variable "instance_profile_name" {
  default = null
}

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-2023.*-x86_64"]
  }
}

resource "aws_instance" "web" {
  ami                         = data.aws_ami.amazon_linux.id
  instance_type               = "t3.micro"
  subnet_id                   = aws_subnet.public.id
  vpc_security_group_ids      = [aws_security_group.web.id]
  iam_instance_profile        = var.instance_profile_name
  user_data_replace_on_change = true
  tags                        = { Name = "itg-inventory" }

  user_data = <<-EOF
    #!/bin/bash
    dnf install -y httpd nginx
    sed -i 's/^Listen 80$/Listen 8080/' /etc/httpd/conf/httpd.conf
    rm -rf /var/www/html
    mkdir -p /var/www/releases /var/www/placeholder
    echo "ITG server ready" > /var/www/placeholder/index.html
    ln -sfn /var/www/placeholder /var/www/current
    ln -sfn /var/www/current /var/www/html

    cat > /etc/nginx/nginx.conf <<'NGINXCONF'
    pid /run/nginx.pid;
    events {}
    http {
      server {
        listen 80 default_server;
        location / {
          proxy_pass http://127.0.0.1:8080;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
        }
      }
    }
    NGINXCONF

    cat > /opt/deploy.sh <<'DEPLOY'
    #!/bin/bash
    set -eo pipefail
    REPO=$1; REF=$2
    D=/var/www/releases/$(date +%s)
    mkdir -p $D
    curl -fsSL https://github.com/$REPO/archive/$REF.tar.gz | tar xz -C $D --strip-components=1
    ln -sfn $D/app /var/www/current
    curl -fsS http://localhost/ -o /tmp/health.html
    grep -qi inventory /tmp/health.html
    echo "Deployed $REF OK"
    DEPLOY
    chmod +x /opt/deploy.sh

    systemctl enable --now httpd nginx
  EOF
}
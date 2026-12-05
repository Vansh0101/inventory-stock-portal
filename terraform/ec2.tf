data "aws_ami" "amazon_linux" {

  most_recent = true

  owners = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*"]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }
}

resource "aws_key_pair" "inventory_key" {

  key_name = "inventory-key"

  public_key = file(
    pathexpand("~/.ssh/id_rsa.pub")
  )
}

resource "aws_instance" "inventory_server" {

  ami = data.aws_ami.amazon_linux.id

  instance_type = "t2.micro"

  subnet_id = aws_subnet.public_subnet.id

  vpc_security_group_ids = [
    aws_security_group.inventory_sg.id
  ]

  key_name = aws_key_pair.inventory_key.key_name
  user_data = file("${path.module}/user_data.sh")

  associate_public_ip_address = true

  tags = {
    Name = "Inventory-Server"
  }

  depends_on = [
    aws_route_table_association.public_assoc
  ]
}
output "instance_id" {

  value = aws_instance.inventory_server.id
}

output "public_ip" {

  value = aws_instance.inventory_server.public_ip
}

output "vpc_id" {

  value = aws_vpc.inventory_vpc.id
}
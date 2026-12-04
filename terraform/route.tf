resource "aws_route_table" "public_rt" {

  vpc_id = aws_vpc.inventory_vpc.id

  route {

    cidr_block = "0.0.0.0/0"

    gateway_id = aws_internet_gateway.inventory_igw.id

  }

  tags = {
    Name = "Inventory-Public-RT"
  }
}

resource "aws_route_table_association" "public_assoc" {

  subnet_id = aws_subnet.public_subnet.id

  route_table_id = aws_route_table.public_rt.id
}
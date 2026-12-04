resource "aws_internet_gateway" "inventory_igw" {

  vpc_id = aws_vpc.inventory_vpc.id

  tags = {
    Name = "Inventory-IGW"
  }
}

#!/bin/bash
 
dnf update -y
 
dnf install httpd -y
 
dnf install nginx -y
 
systemctl enable httpd
systemctl start httpd
 
systemctl enable nginx
systemctl start nginx
 
mkdir -p /var/www/html
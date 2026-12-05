#!/bin/bash
set -e
printf '%s\n' "$EC2_SSH_KEY" > key && chmod 600 key
ssh -o StrictHostKeyChecking=no -o ConnectTimeout=20 -o ConnectionAttempts=5 -i key ec2-user@"$EC2_HOST" \
  "sudo /opt/deploy.sh $GITHUB_REPOSITORY $1"

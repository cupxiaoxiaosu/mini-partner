#!/bin/bash

echo "停止所有服务..."

# 查找并停止所有相关进程
pkill -f "account-server.*npm run dev" || true
pkill -f "server.*npm run dev" || true
pkill -f "client.*npm run serve" || true
pkill -f "vue-cli-service serve" || true
pkill -f "ts-node-dev.*account-server" || true
pkill -f "ts-node-dev.*server" || true

echo "所有服务已停止"


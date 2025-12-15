#!/bin/bash

# Partner管理系统启动脚本

echo "=========================================="
echo "Partner管理系统启动脚本"
echo "=========================================="
echo ""

# 检查MySQL是否运行
echo "检查MySQL服务..."
if ! mysqladmin ping -h localhost --silent 2>/dev/null; then
    echo "⚠️  警告: MySQL服务可能未运行"
    echo "   请确保MySQL已启动，否则Server将无法连接数据库"
    echo ""
fi

# 启动Account Server
echo "启动Account Server (端口 3001)..."
cd account-server
npm run dev > ../logs/account-server.log 2>&1 &
ACCOUNT_SERVER_PID=$!
echo "Account Server PID: $ACCOUNT_SERVER_PID"
cd ..

sleep 2

# 启动Server（会自动初始化数据库）
echo "启动Server (端口 3000)..."
cd server
npm run dev > ../logs/server.log 2>&1 &
SERVER_PID=$!
echo "Server PID: $SERVER_PID"
cd ..

sleep 3

# 启动Client
echo "启动Client (端口 5173)..."
cd client
npm run serve > ../logs/client.log 2>&1 &
CLIENT_PID=$!
echo "Client PID: $CLIENT_PID"
cd ..

echo ""
echo "=========================================="
echo "所有服务已启动"
echo "=========================================="
echo ""
echo "服务状态:"
echo "  - Account Server: http://localhost:3001 (PID: $ACCOUNT_SERVER_PID)"
echo "  - Server: http://localhost:3000 (PID: $SERVER_PID)"
echo "  - Client: http://localhost:5173 (PID: $CLIENT_PID)"
echo ""
echo "日志文件:"
echo "  - Account Server: logs/account-server.log"
echo "  - Server: logs/server.log"
echo "  - Client: logs/client.log"
echo ""
echo "停止服务:"
echo "  kill $ACCOUNT_SERVER_PID $SERVER_PID $CLIENT_PID"
echo ""
echo "或使用: ./stop.sh"
echo ""

# 等待用户中断
trap "echo ''; echo '正在停止服务...'; kill $ACCOUNT_SERVER_PID $SERVER_PID $CLIENT_PID 2>/dev/null; exit" INT TERM

echo "按 Ctrl+C 停止所有服务"
wait


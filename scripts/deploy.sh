#!/bin/bash

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  视频下载器 Docker 部署脚本${NC}"
echo -e "${GREEN}========================================${NC}"

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo -e "${RED}错误: Docker 未安装${NC}"
    echo "请先安装 Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# 检查 Docker Compose 是否安装
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}错误: Docker Compose 未安装${NC}"
    echo "请先安装 Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

# 选择部署模式
echo -e "${YELLOW}请选择部署模式:${NC}"
echo "1) 生产模式 (推荐)"
echo "2) 开发模式"
echo "3) 停止服务"
echo "4) 查看日志"
read -p "请输入选项 [1-4]: " choice

case $choice in
    1)
        echo -e "${GREEN}启动生产模式...${NC}"
        # 创建必要目录
        mkdir -p logs config
        
        # 构建并启动
        docker-compose up -d --build
        
        # 等待服务启动
        echo -e "${YELLOW}等待服务启动...${NC}"
        sleep 10
        
        # 检查服务状态
        if docker ps | grep -q "video-downloader-app"; then
            echo -e "${GREEN}✓ 服务启动成功！${NC}"
            echo -e "${GREEN}访问地址: http://localhost:3000${NC}"
        else
            echo -e "${RED}✗ 服务启动失败，请检查日志${NC}"
            docker-compose logs
        fi
        ;;
    2)
        echo -e "${GREEN}启动开发模式...${NC}"
        docker-compose -f docker-compose.dev.yml up -d --build
        echo -e "${GREEN}开发服务已启动，支持热重载${NC}"
        echo -e "${GREEN}访问地址: http://localhost:3000${NC}"
        ;;
    3)
        echo -e "${YELLOW}停止服务...${NC}"
        docker-compose down
        docker-compose -f docker-compose.dev.yml down 2>/dev/null
        echo -e "${GREEN}服务已停止${NC}"
        ;;
    4)
        echo -e "${YELLOW}查看日志 (按 Ctrl+C 退出)${NC}"
        docker-compose logs -f
        ;;
    *)
        echo -e "${RED}无效选项${NC}"
        exit 1
        ;;
esac
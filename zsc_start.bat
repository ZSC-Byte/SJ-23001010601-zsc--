@echo off
chcp 65001 >nul
REM 姓名：邹思成 | 学号：23001010601 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动脚本——检查 Node、安装依赖、生成 .env、可选初始化数据库、启动服务并打开浏览器
REM 用法：zsc_start.bat        直接启动
REM       zsc_start.bat init   先重建数据库（会清空并重建表与测试数据）
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 18 及以上版本并加入 PATH。
  pause
  exit /b 1
)

cd backend

if not exist node_modules (
  echo [1/4] 安装后端依赖...
  call npm config set registry https://registry.npmmirror.com
  call npm install
  if errorlevel 1 (
    echo [错误] 依赖安装失败，请检查网络后重试。
    pause
    exit /b 1
  )
) else (
  echo [1/4] 后端依赖已存在，跳过安装。
)

if not exist .env (
  if exist .env.example (
    copy /y .env.example .env >nul
    echo [2/4] 已根据 .env.example 生成 backend\.env
    echo       请在记事本中填写数据库密码与硅基流动 Key，保存并关闭后继续。
    start /wait notepad .env
  ) else (
    echo [错误] 缺少 backend\.env，请参考 .env.example 创建。
    pause
    exit /b 1
  )
) else (
  echo [2/4] 已检测到 backend\.env。
)

if /i "%~1"=="init" (
  echo [3/4] 初始化数据库（重建表并写入测试数据）...
  call npm run init-db
  if errorlevel 1 (
    echo [错误] 数据库初始化失败，请检查 .env 中的数据库配置与 MySQL 服务。
    pause
    exit /b 1
  )
) else (
  echo [3/4] 跳过数据库初始化，如需重建请执行 zsc_start.bat init
)

echo [4/4] 启动服务：http://localhost:8601/
echo       前台：http://localhost:8601/index.html    后台：http://localhost:8601/admin.html
echo       按 Ctrl+C 可停止服务。
start "" cmd /c "ping -n 4 127.0.0.1 >nul && start http://localhost:8601/"
call npm start
endlocal

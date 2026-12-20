# 可靠 UDP 网页演示

从仓库根目录运行 `make demo`，访问 [本机演示](http://127.0.0.1:8765/demo/)。需要 Python 3 和现代浏览器。端口冲突时用 `make demo DEMO_PORT=8766`，然后打开对应端口。结束时按 Ctrl+C。服务绑定本机回环地址，请从项目根目录启动。

默认回放 Git 中 11 月 14 日的 [真实 C 两端日志](../docs/progress/2026-11-14-sender-contract/real-transfer/)，克隆后即可展示。用于现场测试时，在另一个终端运行 `make demo-capture`，再打开 [本次采集回放](http://127.0.0.1:8765/demo/?source=fresh)。采集复用真实发送端、接收端和本机 UDP 转发器，验证接收文件哈希后写入 `results/demo-replay/`。网页读取已生成的日志。重新采集使用同一路径，需保存证据时先复制该目录。

建议的演示顺序：

1. 选「First DATA lost」，点「Find timeout」。指出累计确认位置和 RTO，再点「Next event」看到重传次数增加。
2. 点「Show result」，核对源文件和接收文件 SHA-256。
3. 选「First FIN_ACK lost」，展示超时后的 FIN 重发。这个场景只丢一次完成确认，可以恢复。全部完成确认丢失的行为由 `tests/test_transfer.py` 的 `test_all_fin_ack_loss_preserves_saved_file` 单独验证。

此处使用本机故障注入的功能验证数据。页面提供逐事件 CSV 和两端输出的原始证据。

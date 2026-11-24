const byId = (id) => document.getElementById(id);
const historical = "../docs/progress/2026-11-14-sender-contract/real-transfer/";
const fresh = new URLSearchParams(location.search).get("source") === "fresh";
const directory = fresh ? "../results/demo-replay/" : historical;
const buttons = ["reset", "timeout", "next", "finish"];
const names = ["drop-type-3", "drop-type-4", "drop-type-6"];
const fields = ["event", "event_index", "elapsed_ms", "packet_type", "sequence", "base",
  "retransmissions", "rto_ms", "cwnd_packets"];
let rows = [];
let result;
let loadNumber = 0;
let firstTimeout = -1;

function traceRows(csv) {
  // Sender traces contain numeric fields and unquoted event names.
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const columns = header.split(",");
  if (!fields.every((field) => columns.includes(field))) throw new Error("缺少参数列");
  return lines.map((line) => {
    const values = line.split(",");
    if (values.length !== columns.length) throw new Error("CSV 行不完整");
    return Object.fromEntries(columns.map((column, i) => [column, values[i]]));
  });
}

function show(index) {
  const row = rows[index];
  byId("position").value = index;
  for (const [element, key] of [["base", "base"], ["retries", "retransmissions"], ["rto", "rto_ms"], ["cwnd", "cwnd_packets"]]) {
    byId(element).textContent = row[key];
  }
  byId("event").textContent = `#${row.event_index} · ${row.elapsed_ms} ms · ${row.event} · 类型 ${row.packet_type} · 序号 ${row.sequence}`;
  const ended = index === rows.length - 1;
  byId("source").textContent = ended ? result.source_sha256 : "查看结果后显示";
  byId("target").textContent = ended ? result.sha256 : "查看结果后显示";
  byId("hashes").open = ended;
  byId("next").disabled = ended;
  byId("status").textContent = ended
    ? `传输完成 · ${result.bytes} 字节 · SHA-256 ${result.source_sha256 === result.sha256 ? "一致" : "不一致"}`
    : `${fresh ? "本次本机采集" : "仓库记录 · 2026-11-14"} · 第 ${index + 1} / ${rows.length} 个事件`;
}

async function load() {
  const request = ++loadNumber;
  const name = byId("scenario").value;
  if (!names.includes(name)) return;
  for (const id of [...buttons, "position"]) byId(id).disabled = true;
  for (const id of ["base", "retries", "rto", "cwnd", "event", "source", "target"]) byId(id).textContent = "—";
  byId("hashes").open = false;
  byId("status").textContent = "正在加载测试记录…";
  for (const id of ["trace", "report"]) byId(id).removeAttribute("href");
  const trace = directory + name + ".csv";
  const report = directory + name + ".json";
  try {
    const responses = await Promise.all([fetch(trace, {cache: "no-store"}), fetch(report, {cache: "no-store"})]);
    if (!responses.every((r) => r.ok)) throw new Error("找不到运行日志");
    const [csv, evidence] = await Promise.all([responses[0].text(), responses[1].json()]);
    if (request !== loadNumber) return;
    const events = traceRows(csv);
    if (!events.length || events[events.length - 1].event !== "complete" ||
        evidence.scenario !== name || evidence.sender_exit !== 0 ||
        ![evidence.sha256, evidence.source_sha256].every((v) => /^[a-f0-9]{64}$/.test(v))) {
      throw new Error("运行证据不完整");
    }
    rows = events;
    result = evidence;
    firstTimeout = rows.findIndex((row) => row.event === "timeout");
    byId("position").max = rows.length - 1;
    byId("trace").href = trace;
    byId("report").href = report;
    for (const id of [...buttons, "position"]) byId(id).disabled = false;
    byId("timeout").disabled = firstTimeout < 0;
    show(0);
  } catch (error) {
    if (request === loadNumber) byId("status").textContent = `读取失败：${error.message}。请按演示说明启动本地服务。`;
  }
}

byId("reset").onclick = () => show(0);
byId("timeout").onclick = () => show(firstTimeout);
byId("next").onclick = () => show(Number(byId("position").value) + 1);
byId("finish").onclick = () => show(rows.length - 1);
byId("position").oninput = () => show(Number(byId("position").value));
byId("scenario").onchange = load;
load();

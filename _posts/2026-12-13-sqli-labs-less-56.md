---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-56"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-56"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-56

## 实验模块

模块：SQL注入

场景：限次挑战与一层括号内的单引号字符串

## 漏洞场景

与 Less-55 相比，本关括号内还包含字符串定界。两关都要先核对输入如何变成查询值。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET id，一层括号内的单引号字符串；POST key 提交答案 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |
| 挑战预算 | 14 次 |
| 结果展示 | 直接显示匹配行的账号字段 |

## 测试过程

1. **发送的请求**

先在自己的本地靶场完成挑战数据库初始化，再运行这条普通查询。它会消耗一次尝试，先确认页面剩余次数。示例保留服务器签发的 Cookie，不自动跟随刷新或重置提示。

```powershell
$labBase = 'http://localhost/sqli-labs'
$labCookieJar = [IO.Path]::GetTempFileName()
curl.exe -i -c "$labCookieJar" "$labBase/Less-56/"
curl.exe -i -b "$labCookieJar" -c "$labCookieJar" "$labBase/Less-56/?id=1"
Remove-Item -LiteralPath $labCookieJar
```

2. **服务器返回**

带 id 的请求使计数增加，正文包含当前次数和 14 次预算。若匹配记录，正文显示对应的用户名和密码字段。 主查询的详细数据库错误输出被注释。

超过预算时页面给出重置提示及 Refresh 响应头。挑战重置会重新生成表名、列名和数据，旧一轮的答案不能直接代表新一轮。

3. **修复复核**

在修复版本的独立测试数据中验证正常编号、无效编号和未匹配编号。编号经过整数校验后绑定到 `:id`。把计数器测试放在独立测试数据库，分别覆盖预算内、预算边界和超过预算，并检查失败路径立即停止业务处理。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 为什么需要记录挑战轮次？

重置会改变挑战数据。复盘时需要记录本轮计数与页面状态，避免将不同轮次的现象混在一起。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

查询参数采用绑定。动态表名和列名由受控服务端配置管理，答案值单独绑定。尝试次数在服务器端原子更新，重置操作要有明确的状态边界，错误信息写入受控日志。

## 学习总结

Less-56 的检查重点是一层括号内的单引号字符串、14 次预算和记录字段展示。把请求消耗与页面反馈一起记录，才能比较同一轮挑战的行为。

## 参考源码

[Less-56/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-56/index.php) · [sql-connections/functions.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/sql-connections/functions.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-56)

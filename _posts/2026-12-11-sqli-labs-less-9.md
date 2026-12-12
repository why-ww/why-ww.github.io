---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-9"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-9"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-9

## 实验模块

模块：SQL注入

场景：相同页面与时间侧信道

## 漏洞场景

题目名称：Less-9；平台：SQLi-Labs；方向：Web。

Less-9 进一步减少可见信息：两个分支打印相同文字。页面一样只能说明展示内容一样，不能证明数据库执行路径、资源消耗和耗时也完全相同。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 单引号字符串 |
| 页面反馈 | 查询有结果和无结果时均显示相同成功文字，数据库错误不直接输出。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-9/?id=1"
curl.exe -i "$labBase/Less-9/?id=999999"
```

2. **服务器返回**

这两条请求都能看到 `You are in...........`。两个结果分支返回相同的文字。

正文相同无法判断有没有匹配行。正常的耗时波动也不能作为查询结果。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT 1 FROM users WHERE id = :id LIMIT 1;
```

在修复版重复发送正常请求，核对服务端使用固定模板绑定编号。分别用测试数据覆盖命中和未命中分支。

## 分析与解答

### 1. 为什么这关通常归入时间盲注？

因为页面内容提供的信息被压缩了，时间成为可能观察的间接维度。但当前环境是否存在稳定信号，需要实际证据。

### 2. 页面全部统一是不是安全设计？

统一异常输出有价值，但它不能代替参数绑定，也不能自动消除所有侧信道。

## 漏洞原理与修复思路

采用参数化查询、合理的查询超时与资源限制，配合异常日志和性能监控。超时限制是影响控制，不是注入根因修复。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-9 的重点是“页面相同不等于执行相同”。不要把偶发延迟当成已验证的攻击结果。

## 参考源码

[Less-9/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-9/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-9)

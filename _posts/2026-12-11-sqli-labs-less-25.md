---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-25"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-25"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-25

## 实验模块

模块：SQL注入

场景：逻辑词黑名单与误伤问题

## 漏洞场景

题目名称：Less-25；平台：SQLi-Labs；方向：Web。

Less-25 尝试删除部分逻辑关键字。阅读这类代码的重点不是背诵词表，而是判断它是否真正按 SQL 语法工作，以及删改之后的数据仍以什么方式进入数据库。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 经过逻辑词替换后进入单引号字符串 |
| 页面反馈 | 正常显示查询字段，错误时输出数据库异常，并有过滤结果提示。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-25/?id=1"
curl.exe -i "$labBase/Less-25/?id=999999"
```

2. **服务器返回**

匹配记录时有账号字段。正常数字输入经过过滤后仍为原值，页面的过滤提示会展示处理结果。

对照原始编号和提示中的值，能确认正常编号通过了过滤。这个结果只覆盖正常输入。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

修复版绑定正整数编号，校验失败直接返回输入错误，并移除前端过滤调试信息。

## 分析与解答

### 1. 删除几个 SQL 单词为什么不能证明安全？

SQL 是有语法和上下文的语言，简单文本替换无法建立“输入只能是数据”的保证。

### 2. 过滤结果提示应该放在生产页面吗？

调试提示有助于学习，但生产环境不应泄露内部处理细节，应放入受控诊断记录。

## 漏洞原理与修复思路

编号按类型和范围验证，数据库查询使用参数绑定；移除生产环境中的过滤调试回显与原始数据库错误。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-25 的重点是审查黑名单的安全保证，而非把某几个词视为漏洞的全部原因。

## 参考源码

[Less-25/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-25/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-25)

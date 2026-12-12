---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-27"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-27"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-27

## 实验模块

模块：SQL注入

场景：关键字大小写规则的边界

## 漏洞场景

题目名称：Less-27；平台：SQLi-Labs；方向：Web。

Less-27 的过滤函数列举了多个关键字写法，并混合使用不同正则标志。它适合练习准确阅读程序语义：正则中的标志有各自含义，不能看到多个规则就认为覆盖所有形式。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 多条字符与关键字替换之后的单引号字符串 |
| 页面反馈 | 成功显示账号字段，失败显示数据库错误，并有过滤提示。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-27/?id=1"
curl.exe -i "$labBase/Less-27/?id=999999"
```

2. **服务器返回**

存在记录时显示账号字段及过滤提示；未匹配时不显示账号字段。

普通数字不受关键字大小写规则影响。过滤提示记录的是字符串处理结果，不能证明查询采用了参数绑定。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

检查修复版的 SQL 使用固定模板，并核对无效编号不会执行查询。

## 分析与解答

### 1. 为什么逐一列举大小写形式很脆弱？

它把安全性建立在不断补充文本情况上，容易漏掉语法或表示差异，也难以维护。

### 2. 应该把正则写得更复杂吗？

对于整数编号，简单明确的格式校验更合适。阻止 SQL 结构变化应交给参数绑定。

## 漏洞原理与修复思路

删除把文本黑名单当成数据库防线的设计；保留明确业务校验，使用绑定参数并收紧错误展示。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-27 的核心是区分正则语义与数据库语法。最可靠的查询设计不需要列举所有危险单词形式。

## 参考源码

[Less-27/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-27/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-27)

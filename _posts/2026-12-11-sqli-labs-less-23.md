---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-23"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-23"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-23

## 实验模块

模块：SQL注入

场景：删除注释字符为何不是根本修复

## 漏洞场景

题目名称：Less-23；平台：SQLi-Labs；方向：Web。

Less-23 在输入处理里增加了针对注释相关字符的替换。它适合用来理解黑名单的局限：移除部分字符只是在改写文本，没有让数据库区分代码与数据。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 经过字符替换后进入单引号字符串 |
| 页面反馈 | 成功分支显示账号字段，失败分支显示数据库错误。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-23/?id=1"
curl.exe -i "$labBase/Less-23/?id=999999"
```

2. **服务器返回**

存在记录时返回用户名和密码字段。未匹配时这两个字段不显示；实际数据库错误才会出现在错误输出处。

正常数字不需要字符替换。页面是否有结果，取决于数据库是否存在匹配行。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

修复版收到 `abc` 或空编号时应直接返回编号格式提示，勿将其修改为另一个值后继续查询。

## 分析与解答

### 1. 过滤越来越严格，最终能替代参数绑定吗？

不应这样设计。规则可能误伤正常文本，也可能与数据库语法、编码和处理顺序不一致。

### 2. 为什么不建议悄悄删掉错误字符？

删除后可能变成另一个合法但非用户原意的值，造成难以解释的业务行为。明确拒绝更容易理解和审计。

## 漏洞原理与修复思路

对编号使用明确的类型与范围校验；查询使用占位符；对不合法输入返回清晰的业务错误，不依靠字符删除维护 SQL 结构。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-23 的学习重点是区分文本过滤与结构隔离。减少某些字符不等于消除拼接风险。

## 参考源码

[Less-23/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-23/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-23)

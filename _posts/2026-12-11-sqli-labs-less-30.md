---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-30"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-30"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-30

## 实验模块

模块：SQL注入

场景：参数解析一致性与双引号查询

## 漏洞场景

题目名称：Less-30；平台：SQLi-Labs；方向：Web。

Less-30 延续 Less-29 的双路径解析设计，主要改变数据库端的字符串上下文。它适合把输入解析、校验、业务使用和查询执行连成一条完整审查链。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | login.php 的 GET 参数 id 与原始查询字符串 |
| 查询上下文 | 业务取得的 id 由双引号包裹后进入 SQL |
| 页面反馈 | login.php 显示查询字段或错误；index.php 的错误输出行为与其不完全相同。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，用一个已知存在的测试编号分别访问两个入口。两条请求都只发送一个合法编号。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-30/index.php?id=1"
curl.exe -i "$labBase/Less-30/login.php?id=1"
```

2. **服务器返回**

命中记录时可以看到账号字段。页面的 Query String 提示展示传入的查询字符串。`index.php` 的详细数据库错误输出被注释，`login.php` 仍有错误输出。

3. **修复复核**

在修复版本的参数解析测试里覆盖单一合法值、缺失值和重复字段。对重复字段直接返回输入错误，再检查数据库查询没有执行。合法编号使用同一个校验后的值绑定到模板。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 1. 只统一参数解析就彻底解决了吗？

它能消除校验与使用不一致，但数据库层仍需要参数绑定，避免其他入口重新引入拼接。

### 2. 和 Less-29 的区别应该怎么记？

两关共享解析一致性主题，主要查询上下文分别是单引号与双引号；还应分别核对所读文件的错误输出。

## 漏洞原理与修复思路

建立单一输入解析入口，拒绝重复关键字段，校验后使用同一个值；失败终止；固定 SQL 模板并绑定参数，统一处理异常。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

到 Less-30，可以把前面的学习归纳为一条检查顺序：输入从哪来、经过什么处理、在哪次数据库调用中使用、页面又暴露了什么。

## 参考源码

[Less-30/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-30/index.php) · [Less-30/login.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-30/login.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-30)

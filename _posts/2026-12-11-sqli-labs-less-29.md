---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-29"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-29"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-29

## 实验模块

模块：SQL注入

场景：重复参数与校验使用不一致

## 漏洞场景

题目名称：Less-29；平台：SQLi-Labs；方向：Web。

Less-29 的重点是解析一致性。上游目录里的 index.php 是基础查询页，模拟过滤器在 login.php。后者分别从原始查询字符串和框架参数中取得值，校验对象与实际使用对象可能并不一致。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | login.php 的 GET 参数 id 与原始查询字符串 |
| 查询上下文 | 应用使用的 id 进入单引号字符串；校验另取一份解析结果 |
| 页面反馈 | login.php 可显示字段或数据库错误；校验失败路径设置重定向。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成本地靶场地址，用一个已知存在的测试编号分别访问两个入口。两条请求都只发送一个合法编号。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-29/index.php?id=1"
curl.exe -i "$labBase/Less-29/login.php?id=1"
```

2. **服务器返回**

命中记录时可以看到账号字段。页面的 Query String 提示展示传入的查询字符串。`index.php` 的失败分支与 `login.php` 都保留了数据库错误输出。

3. **修复复核**

在修复版本的参数解析测试里覆盖单一合法值、缺失值和重复字段。对重复字段直接返回输入错误，再检查数据库查询没有执行。合法编号使用同一个校验后的值绑定到模板。

```sql
SELECT username FROM users WHERE id = :id LIMIT 1;
```

## 分析与解答

### 1. 这是已经部署了真实 Java WAF 吗？

不是。源码中的函数是在 PHP 中模拟一种参数处理行为，不能把它写成所有 Java 或 WAF 产品的统一规则。

### 2. 重定向是不是就不再执行后续代码？

不是。设置响应头与终止服务端处理是两件事，拒绝分支需要明确停止后续业务执行。

## 漏洞原理与修复思路

统一参数解析，拒绝不允许的重复字段；校验并使用同一个规范化值；失败立即终止；SQL 层仍使用参数绑定。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

Less-29 的核心是“检查的值必须等于使用的值”。外围过滤和数据库参数化解决的是不同层的问题。

## 参考源码

[Less-29/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-29/index.php) · [Less-29/login.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-29/login.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-29)

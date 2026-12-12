---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-10"
date: 2026-12-11
completed: true
module: "SQL注入"
sqli_lab: "less-10"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-10

## 实验模块

模块：SQL注入

场景：双引号时间侧信道场景

## 漏洞场景

题目名称：Less-10；平台：SQLi-Labs；方向：Web。

Less-10 延续 Less-9 的统一页面表现，只改变输入的字符串上下文。它适合练习把“输入如何进入查询”和“执行结果如何被观察”分成两个独立问题。

| 观察项 | 源码中的行为 |
| --- | --- |
| 输入位置 | GET 参数 id |
| 查询上下文 | 双引号字符串 |
| 页面反馈 | 两个结果分支均显示相同固定文字，详细数据库错误不输出。 |

## 测试过程

1. **发送的请求**

把 `$labBase` 改成你的本地靶场地址。用已知存在的测试编号替换 `1`，用已知未占用的编号替换 `999999`。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-10/?id=1"
curl.exe -i "$labBase/Less-10/?id=999999"
```

2. **服务器返回**

两个分支都显示 `You are in...........`，和 Less-9 一样。

仅凭响应无法判断数据库返回了哪条分支，也无法看出旧代码使用了哪种引号。

3. **修复复核**

在修复版本中，把编号验证为整数，再绑定到 `:id`。

```sql
SELECT 1 FROM users WHERE id = :id LIMIT 1;
```

确认修复版只将整数绑定到 `:id`。对已存在编号、未占用编号和无效类型分别核对数据库调用及页面状态。

## 分析与解答

### 1. 输入是数字，为什么还说是字符串上下文？

上下文由后端 SQL 如何构建决定。浏览器输入 1，后端仍可以把它放进字符串里。

### 2. 与 Less-6 有什么不同？

两者都使用双引号，但 Less-6 仍输出数据库错误，本关把详细错误隐藏并统一页面文字。

## 漏洞原理与修复思路

明确 id 类型并绑定参数；统一错误处理；使用性能监控定位慢查询，不将“响应快”作为不存在注入的证明。

修复验收要同时看两件事：正常业务仍能工作，来自请求或存储记录的值始终作为数据传入数据库。只隐藏错误、改变页面文字或增加文本替换，都不能单独证明 SQL 构建已经安全。

## 学习总结

同样的引号上下文可以配合不同的输出方式。判断关卡需要同时看输入结构和观察通道。

## 参考源码

[Less-10/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-10/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-10)

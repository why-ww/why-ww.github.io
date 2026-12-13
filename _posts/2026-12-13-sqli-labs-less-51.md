---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-51"
date: 2026-12-13
completed: true
module: "SQL注入"
sqli_lab: "less-51"
deployment: "local"
environment_status: "source-reviewed"
---

# SQLi-Labs Lab - Less-51

## 实验模块

模块：SQL注入

场景：排序参数的字符串语义与多语句接口

## 漏洞场景

本关接收 sort 参数。传入数字时，旧查询仍将它放进引号中，排序表达式成为字符串常量。数据库使用 mysqli_multi_query 处理结果集。查询异常会显示详细错误。

| 观察项 | 本关行为 |
| --- | --- |
| 输入位置与上下文 | GET sort，进入 ORDER BY 的单引号字符串位置 |
| 环境 | 本地 SQLi-Labs；数据库需完成初始化 |

## 测试过程

1. **发送的请求**

把本地靶场地址改好后，在 PowerShell 分别发送两个普通排序请求。查看返回表格的行顺序和三列内容。

```powershell
$labBase = 'http://localhost/sqli-labs'
curl.exe -i "$labBase/Less-51/?sort=1"
curl.exe -i "$labBase/Less-51/?sort=2"
```

2. **服务器返回**

服务器返回包含编号、用户名和密码的表格。两个值都被解释为字符串常量，不能据此要求按第一列或第二列排序。无有效排序键时，行顺序不具有稳定保证。 真正的查询异常会进入详细错误输出分支。

3. **修复复核**

修复版只接受约定的排序选项，在服务端映射到上述固定语句之一。排序字段属于查询结构，不能将列名作为普通值绑定后期待它变成标识符。对未定义选项返回输入错误。复核同名用户的排序，第二个固定键 id 用来稳定顺序。

```sql
SELECT id, username FROM users ORDER BY id ASC;
SELECT id, username FROM users ORDER BY username ASC, id ASC;
```

## 分析与解答

### 为什么排序参数不能直接当普通值绑定？

参数占位符表示数据值。列名、排序方向等结构应由服务器选择预先定义的合法片段或完整语句。

### 如何判断这次复核是否有效？

同时核对请求参数、响应分支和修复版本的数据库调用。正常请求得到结果只能证明该业务路径可用，确认参数绑定还需要检查实际执行的固定模板及参数传递。

## 漏洞原理与修复思路

使用服务端排序白名单，数据库账号只授予页面所需的读取权限。业务只有一次查询时使用单语句接口。页面只展示必要字段，密码从结果展示中移除。

## 学习总结

本关需要区分排序字段、字符串常量与数据值。给排序输入加引号会改变查询含义。修复时用白名单保证结构由服务器确定。

## 参考源码

[Less-51/index.php](https://github.com/Audi-1/sqli-labs/blob/e96f21776372c8613a7e565106e62bc01a59355e/Less-51/index.php)

[返回 SQLi-Labs 学习路线]({{ '/sqli-labs/' | relative_url }}#less-51)

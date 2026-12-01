---
layout: writeup
tags: [sqli-labs, SQL注入]
title: "SQLi-Labs Lab Report - Less-2"
date: 2026-12-01
completed: true
module: "SQL注入"
sqli_lab: "less-2"
deployment: "local"
environment_status: "verified"
---

# SQLi-Labs Lab - Less-2

## 实验模块

模块：SQL注入

场景：GET - Error Based - Integer Based

## 漏洞场景

题目名称：Less-2；平台：SQLi-Labs；方向：Web。

页面通过 GET 参数 <code>id</code> 查询用户。本关的 <code>id</code> 在原 SQL 中按数字直接拼接，输入外面没有单引号。因此可以从数字后面直接接入 SQL 条件或联合查询。

## 测试过程

1. 访问 <code>/Less-2/?id=1</code>，页面按 id 显示用户信息，确认入口仍是 URL 中的 <code>id</code> 参数。

2. 与 Less-1 比较闭合方式。Less-1 的输入被单引号包住，需要先写 <code>'</code>；Less-2 直接使用数字，输入 <code>1</code> 后就能接 SQL，不需要额外的单引号，也没有括号要关闭。可以用真假条件观察页面是否显示记录：

~~~text
?id=1 AND 1=1--+
?id=1 AND 1=2--+
~~~

前者条件成立，后者不成立。这里的 <code>--+</code> 注释后端可能追加的内容。

3. 为联合查询确定列数：<code>ORDER BY 3</code> 可用于检查第 3 列，<code>ORDER BY 4</code> 如果报错，则说明原查询只有 3 列。Less-1 已确认同一靶场的 users 查询为 3 列，本关也应在实际使用 UNION 前复核。

~~~text
?id=1 ORDER BY 3--+
?id=1 ORDER BY 4--+
~~~

4. 用不存在的 <code>id=-1</code> 让原查询不返回记录，再把自己的三列结果接上。页面的用户名、密码位置分别对应联合查询的第 2、3 列：

~~~text
?id=-1 UNION SELECT 1,2,3--+
~~~

5. 已知本地靶场的 users 表有 <code>username</code> 和 <code>password</code> 字段后，可直接把第 2、3 列换成实际数据。页面只显示第一条结果时，看到一组用户名和密码即可验证读取成功，不必逐个枚举全部用户。

~~~text
?id=-1 UNION SELECT 1,username,password FROM users--+
~~~

## 分析与解答

### 1. 为什么本关不用单引号？

可把后台查询理解为 <code>WHERE id=$id</code>。输入 <code>1</code> 后会成为 <code>WHERE id=1</code>，数字本身就能构成合法条件。Less-1 则是 <code>WHERE id='$id'</code>，必须先结束那对单引号。

### 2. 联合查询是把什么“联合”起来？

<code>UNION SELECT</code> 把原 SELECT 和自己添加的 SELECT 的结果按行接在一起。两侧查询的列数需要相同，所以先确认 3 列，再写 <code>UNION SELECT 1,2,3</code>。它不是在用户名和密码之间增加一个符号。

### 3. 为什么选择 id=-1？

页面一般只显示第一条结果。如果原查询已查到 id=1 的用户，联合查询新增的行可能不显示。使用不存在的 id，让页面优先显示新增查询的结果。这是方便观察的方法，不是联合查询语法的必要条件。

## 漏洞原理与修复思路

本关查询可简化为：

~~~sql
SELECT * FROM users WHERE id=$id LIMIT 0,1;
~~~

用户输入直接成为 SQL 的一部分，数字后可以继续拼接 SQL 结构。修复时应先验证 <code>id</code> 是合法整数，再用预处理语句将其作为参数传入查询，避免字符串拼接；生产环境还应关闭详细数据库错误回显。

## 学习总结

Less-2 与 Less-1 都能使用联合查询。真正改变的是接入方式：Less-1 先关单引号，Less-2 不需要闭合符号。判断能否回显以及如何读取数据，是闭合之后的下一步。

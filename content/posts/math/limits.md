---
title: '数学笔记示例：从定义理解数列极限'
date: 2026-12-10T09:00:00-08:00
draft: false
description: '把极限的直觉写成严格定义，再用一个简单例子检查量词与推导。'
summary: '把极限的直觉写成严格定义，再用一个简单例子检查量词与推导。'
tags: ['数学分析', '极限']
---

> 建站示例，同时演示行内公式、独立公式与推导排版。

## 从直觉到定义

数列 $a_n$ 收敛到 $L$，意味着只要走得足够远，它与 $L$ 的距离就能小于任意给定的正数。

$$
\forall \varepsilon > 0,\quad \exists N \in \mathbb{N},\quad
n > N \Longrightarrow |a_n-L| < \varepsilon.
$$

这里的关键是顺序：$N$ 可以依赖于 $\varepsilon$，但选定 $N$ 后，不等式必须对所有 $n>N$ 成立。

## 一个例子

证明 $a_n=1/n$ 收敛到 $0$。

给定任意 $\varepsilon>0$，取 $N=\lceil 1/\varepsilon\rceil$。当 $n>N$ 时，

$$
\left|\frac{1}{n}-0\right|=\frac{1}{n}<\varepsilon.
$$

所以 $\lim_{n\to\infty}1/n=0$。

## 自检问题

1. 为什么定义要求“所有 $n>N$”，而非“存在一个 $n>N$”？
2. 如果把 $\varepsilon>0$ 改成某个固定的正数，会失去什么？
3. 能否用同样的方法证明 $1/n^2\to 0$？

---
title: '算法笔记示例：二分查找的区间不变量'
date: 2026-12-09T09:00:00-08:00
draft: false
description: '用左闭右开区间实现 lower_bound，并通过不变量解释边界为何正确。'
summary: '用左闭右开区间实现 lower_bound，并通过不变量解释边界为何正确。'
tags: ['算法', 'Python', '二分查找']
---

> 建站示例，同时演示代码高亮与复制按钮。

## 先说明要找什么

给定升序数组，找出第一个大于等于 `target` 的元素下标。如果不存在，返回数组长度。

## 实现

```python
def lower_bound(nums: list[int], target: int) -> int:
    left, right = 0, len(nums)
    while left < right:
        mid = left + (right - left) // 2
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid
    return left


assert lower_bound([], 3) == 0
assert lower_bound([1, 3, 3, 7], 3) == 1
assert lower_bound([1, 3, 3, 7], 8) == 4
```

## 不变量

搜索区间采用 `[left, right)`。始终保持：

- 下标小于 `left` 的元素都小于目标值；
- 下标大于等于 `right` 的元素都大于等于目标值。

每轮至少排除一个元素；循环结束时 `left == right`，两侧性质共同确定答案。

时间复杂度为 $O(\log n)$，额外空间为 $O(1)$。

## 边界检查

空数组、目标小于所有元素、目标大于所有元素、重复元素。写完算法后，用这些情形重新走一遍。

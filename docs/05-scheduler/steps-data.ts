export const schedulerSteps = [
  {
    label: '为什么不用 setTimeout(fn, 0)？',
    desc: 'setTimeout 最小延迟约 4ms，嵌套调用时更长。每帧 16ms，4ms 的损耗太大。MessageChannel 的延迟接近 0，且不受嵌套限制。',
    code: `// setTimeout 的问题
setTimeout(fn, 0); // 实际延迟 4ms+，嵌套时更长

// MessageChannel：接近 0 延迟
const channel = new MessageChannel();
const port = channel.port2;
channel.port1.onmessage = performWorkUntilDeadline;

// 调度一个宏任务（让浏览器有机会处理渲染）
function schedulePerformWorkUntilDeadline() {
  port.postMessage(null);
}`,
    highlight: [5, 6, 7, 10, 11],
  },
  {
    label: '时间切片：每帧执行多少工作？',
    desc: 'Scheduler 给每个任务分配一个 <strong>5ms 的时间片</strong>。每处理完一个 Fiber 节点，检查是否超时。超时则暂停，通过 MessageChannel 在下一个宏任务继续。',
    code: `// 时间片大小：5ms
const frameYieldMs = 5;

function performWorkUntilDeadline() {
  if (scheduledHostCallback !== null) {
    const currentTime = getCurrentTime();
    // 计算截止时间
    deadline = currentTime + frameYieldMs;

    let hasMoreWork = true;
    try {
      hasMoreWork = scheduledHostCallback(hasTimeRemaining, currentTime);
    } finally {
      if (hasMoreWork) {
        // 还有工作，调度下一帧继续
        schedulePerformWorkUntilDeadline();
      }
    }
  }
}

// 在 workLoop 中检查是否需要让出
function shouldYield() {
  return getCurrentTime() >= deadline;
}`,
    highlight: [2, 8, 22, 23],
  },
]

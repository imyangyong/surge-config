const url = typeof $argument === 'string' ? $argument.trim() : ''
const show = content => $done({ title: 'WestData 流量', content })
const format = bytes => `${(bytes / 1073741824).toFixed(2)} GiB`

if (!/^https:\/\/wd-purple\.com\/subscribe\/[\w-]+$/.test(url)) {
  show('请检查本地订阅参数')
} else $httpClient.get({ url, policy: 'DIRECT', timeout: 10 }, (error, response) => {
  if (response && response.status === 403) return show('直连受限（403），请更换网络后重试')
  if (error || !response) return show('订阅请求失败，请检查网络')
  if (response.status !== 200) return show(`订阅请求失败：HTTP ${response.status}`)

  const headers = response.headers || {}
  const key = Object.keys(headers).find(name => name.toLowerCase() === 'subscription-userinfo')
  if (!key) return show('订阅未返回流量信息')
  const usage = {}
  for (const field of headers[key].split(';')) {
    const match = field.trim().match(/^(upload|download|total)\s*=\s*(\d+)$/i)
    if (match) usage[match[1].toLowerCase()] = Number(match[2])
  }
  const { upload, download, total } = usage
  if (![upload, download, total].every(Number.isSafeInteger) || !total) return show('订阅未提供有效额度')
  const used = upload + download
  show(`剩余 ${format(Math.max(0, total - used))}\n已用 ${format(used)} / 总计 ${format(total)}`)
})

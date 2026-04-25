import { useState, useEffect, useRef } from 'react'
import './App.css'

// ============ 模拟数据 ============
const DEPARTMENTS = [
  { name: '生产部', count: 42, color: '#00d4ff' },
  { name: '安监部', count: 28, color: '#00ff88' },
  { name: '运维部', count: 35, color: '#ffd000' },
  { name: '技术部', count: 22, color: '#ff6b6b' },
  { name: '管理部', count: 15, color: '#a78bfa' },
]

const AREAS = [
  { name: 'A区-生产车间', count: 38, max: 50 },
  { name: 'B区-仓储中心', count: 25, max: 40 },
  { name: 'C区-办公楼', count: 42, max: 60 },
  { name: 'D区-设备区', count: 18, max: 30 },
  { name: 'E区-休息区', count: 12, max: 20 },
]

const ALERTS = [
  { id: 1, type: 'danger', msg: '张伟 进入受限区域', time: '19:55', area: 'D区' },
  { id: 2, type: 'warning', msg: '李明 超时停留 >2h', time: '19:48', area: 'A区' },
  { id: 3, type: 'danger', msg: '区域C 人员超限', time: '19:42', area: 'C区' },
  { id: 4, type: 'info', msg: '王强 已离开厂区', time: '19:35', area: '出口' },
  { id: 5, type: 'warning', msg: '赵磊 信号丢失', time: '19:30', area: 'B区' },
  { id: 6, type: 'info', msg: '换班组已开始交接', time: '19:20', area: 'C区' },
]

const PERSONNEL = [
  { id: 'P001', name: '张伟', dept: '生产部', status: 'danger', area: 'D区' },
  { id: 'P002', name: '李明', dept: '安监部', status: 'warning', area: 'A区' },
  { id: 'P003', name: '王强', dept: '运维部', status: 'offline', area: '--' },
  { id: 'P004', name: '赵磊', dept: '技术部', status: 'warning', area: 'B区' },
  { id: 'P005', name: '孙悦', dept: '生产部', status: 'online', area: 'A区' },
  { id: 'P006', name: '周杰', dept: '管理部', status: 'online', area: 'C区' },
  { id: 'P007', name: '吴芳', dept: '运维部', status: 'online', area: 'C区' },
  { id: 'P008', name: '郑凯', dept: '安监部', status: 'online', area: 'A区' },
]

const MAP_AREAS = [
  { id: 'A', name: 'A区-生产车间', x: 8, y: 18, w: 28, h: 28, color: '#00d4ff', capacity: 50 },
  { id: 'B', name: 'B区-仓储中心', x: 60, y: 14, w: 30, h: 24, color: '#00ff88', capacity: 40 },
  { id: 'C', name: 'C区-办公楼', x: 30, y: 42, w: 35, h: 28, color: '#ffd000', capacity: 60 },
  { id: 'D', name: 'D区-设备区', x: 12, y: 60, w: 26, h: 26, color: '#ff4d4d', capacity: 30 },
  { id: 'E', name: 'E区-休息区', x: 60, y: 56, w: 30, h: 26, color: '#a78bfa', capacity: 20 },
]

const MAP_POINTS = [
  { id: 1, x: 18, y: 30, area: 'A区', count: 38, status: 'normal', areaId: 'A' },
  { id: 2, x: 72, y: 25, area: 'B区', count: 25, status: 'normal', areaId: 'B' },
  { id: 3, x: 45, y: 55, area: 'C区', count: 42, status: 'overload', areaId: 'C' },
  { id: 4, x: 25, y: 72, area: 'D区', count: 18, status: 'restricted', areaId: 'D' },
  { id: 5, x: 75, y: 70, area: 'E区', count: 12, status: 'normal', areaId: 'E' },
]

// 带坐标的人员数据（每个人员有初始位置和所属区域）
const MAP_PERSONNEL = [
  { id: 'P001', name: '张伟', dept: '生产部', status: 'danger', areaId: 'D', x: 20, y: 70, color: '#ff4d4d' },
  { id: 'P002', name: '李明', dept: '安监部', status: 'warning', areaId: 'A', x: 20, y: 32, color: '#ffd000' },
  { id: 'P003', name: '王强', dept: '运维部', status: 'offline', areaId: null, x: 50, y: 8, color: '#5a6a80' },
  { id: 'P004', name: '赵磊', dept: '技术部', status: 'warning', areaId: 'B', x: 70, y: 22, color: '#ffd000' },
  { id: 'P005', name: '孙悦', dept: '生产部', status: 'online', areaId: 'A', x: 15, y: 28, color: '#00ff88' },
  { id: 'P006', name: '周杰', dept: '管理部', status: 'online', areaId: 'C', x: 42, y: 52, color: '#00ff88' },
  { id: 'P007', name: '吴芳', dept: '运维部', status: 'online', areaId: 'C', x: 50, y: 58, color: '#00ff88' },
  { id: 'P008', name: '郑凯', dept: '安监部', status: 'online', areaId: 'A', x: 25, y: 36, color: '#00ff88' },
  { id: 'P009', name: '陈晨', dept: '生产部', status: 'online', areaId: 'A', x: 12, y: 24, color: '#00ff88' },
  { id: 'P010', name: '林峰', dept: '技术部', status: 'online', areaId: 'B', x: 78, y: 30, color: '#00ff88' },
  { id: 'P011', name: '黄磊', dept: '运维部', status: 'online', areaId: 'C', x: 55, y: 48, color: '#00ff88' },
  { id: 'P012', name: '刘洋', dept: '管理部', status: 'online', areaId: 'E', x: 72, y: 68, color: '#00ff88' },
  { id: 'P013', name: '杨帆', dept: '生产部', status: 'online', areaId: 'A', x: 30, y: 38, color: '#00ff88' },
  { id: 'P014', name: '马超', dept: '安监部', status: 'online', areaId: 'C', x: 38, y: 60, color: '#00ff88' },
  { id: 'P015', name: '韩雪', dept: '技术部', status: 'online', areaId: 'B', x: 65, y: 26, color: '#00ff88' },
  { id: 'P016', name: '谢军', dept: '运维部', status: 'online', areaId: 'D', x: 22, y: 76, color: '#00ff88' },
  { id: 'P017', name: '许婷', dept: '管理部', status: 'online', areaId: 'E', x: 80, y: 72, color: '#00ff88' },
  { id: 'P018', name: '何伟', dept: '生产部', status: 'online', areaId: 'A', x: 18, y: 22, color: '#00ff88' },
]

// 人员移动轨迹模拟数据
const TRAIL_DATA = {
  'P001': [[20,70],[22,65],[25,60],[28,55],[25,60],[22,65],[20,70]],
  'P002': [[20,32],[22,28],[25,24],[22,20],[25,24],[22,28],[20,32]],
  'P005': [[15,28],[18,30],[22,32],[25,28],[22,30],[18,28],[15,28]],
  'P006': [[42,52],[45,50],[48,54],[50,56],[48,54],[45,50],[42,52]],
  'P007': [[50,58],[52,55],[55,52],[53,56],[50,58]],
}

const HOURLY_DATA = [32, 45, 68, 72, 85, 92, 88, 95, 110, 105, 98, 92, 87, 78, 72, 85, 102, 115, 108, 95, 78, 62, 48, 35]

// ============ 子组件 ============

function Header({ time }) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="header-decoration" />
        <span className="header-sub">INTELLIGENT PERSONNEL POSITIONING</span>
      </div>
      <div className="header-center">
        <h1 className="header-title">智能人员定位系统</h1>
        <div className="header-line" />
      </div>
      <div className="header-right">
        <span className="header-time">{time}</span>
        <div className="header-decoration right" />
      </div>
    </header>
  )
}

function StatCard({ label, value, unit, icon, trend }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <div className="stat-value">
          {value}
          <span className="stat-unit">{unit}</span>
        </div>
        <div className="stat-label">{label}</div>
      </div>
      {trend && <div className={`stat-trend ${trend > 0 ? 'up' : 'down'}`}>{trend > 0 ? '↑' : '↓'}{Math.abs(trend)}%</div>}
    </div>
  )
}

function DeptChart() {
  const total = DEPARTMENTS.reduce((s, d) => s + d.count, 0)
  let offset = 0
  return (
    <div className="panel chart-panel">
      <div className="panel-title"><span className="dot" />部门人员分布</div>
      <div className="dept-chart">
        <svg viewBox="0 0 120 120" className="dept-svg">
          {DEPARTMENTS.map((d) => {
            const pct = d.count / total
            const dashArray = `${pct * 314} ${314 - pct * 314}`
            const el = (
              <circle key={d.name} cx="60" cy="60" r="50" fill="none" stroke={d.color} strokeWidth="10"
                strokeDasharray={dashArray} strokeDashoffset={-offset * 314} strokeLinecap="round"
                className="chart-ring" />
            )
            offset += pct
            return el
          })}
          <text x="60" y="55" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">{total}</text>
          <text x="60" y="72" textAnchor="middle" fill="#8b9ab5" fontSize="10">总人数</text>
        </svg>
        <div className="dept-legend">
          {DEPARTMENTS.map((d) => (
            <div key={d.name} className="dept-item">
              <span className="dept-color" style={{ background: d.color }} />
              <span className="dept-name">{d.name}</span>
              <span className="dept-count">{d.count}人</span>
              <span className="dept-pct">{((d.count / total) * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AreaBars() {
  return (
    <div className="panel area-panel">
      <div className="panel-title"><span className="dot green" />区域人员密度</div>
      <div className="area-list">
        {AREAS.map((a) => {
          const pct = (a.count / a.max) * 100
          const statusColor = pct > 85 ? '#ff4d4d' : pct > 60 ? '#ffd000' : '#00ff88'
          return (
            <div key={a.name} className="area-item">
              <div className="area-header">
                <span className="area-name">{a.name}</span>
                <span className="area-count" style={{ color: statusColor }}>{a.count}/{a.max}</span>
              </div>
              <div className="area-bar-bg">
                <div className="area-bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${statusColor}88, ${statusColor})` }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CenterMap({ selectedPersonId, onSelectPerson }) {
  const svgRef = useRef(null)
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 100, h: 100 })
  const [zoom, setZoom] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const selectedPerson = selectedPersonId
  const [hoveredArea, setHoveredArea] = useState(null)
  const [selectedArea, setSelectedArea] = useState(null)
  const [searchText, setSearchText] = useState('')
  const [filterDept, setFilterDept] = useState('all')
  const [showTrails, setShowTrails] = useState(false)
  const [personPositions, setPersonPositions] = useState(() => {
    const pos = {}
    MAP_PERSONNEL.forEach(p => { pos[p.id] = { x: p.x, y: p.y, trailIdx: 0, step: 0 } })
    return pos
  })

  // 人员实时移动模拟
  useEffect(() => {
    const timer = setInterval(() => {
      setPersonPositions(prev => {
        const next = { ...prev }
        Object.keys(next).forEach(id => {
          const trail = TRAIL_DATA[id]
          if (!trail) return
          const pos = next[id]
          const nextStep = pos.step + 1
          if (nextStep >= 10) {
            const nextIdx = (pos.trailIdx + 1) % trail.length
            next[id] = { ...pos, trailIdx: nextIdx, step: 0 }
          } else {
            const from = trail[pos.trailIdx]
            const to = trail[(pos.trailIdx + 1) % trail.length]
            const t = nextStep / 10
            next[id] = {
              ...pos,
              x: from[0] + (to[0] - from[0]) * t,
              y: from[1] + (to[1] - from[1]) * t,
              step: nextStep,
            }
          }
        })
        return next
      })
    }, 200)
    return () => clearInterval(timer)
  }, [])

  // 缩放
  const handleWheel = (e) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newZoom = Math.max(0.5, Math.min(4, zoom * delta))
    const rect = svgRef.current.getBoundingClientRect()
    const mx = ((e.clientX - rect.left) / rect.width) * viewBox.w + viewBox.x
    const my = ((e.clientY - rect.top) / rect.height) * viewBox.h + viewBox.y
    const newW = 100 / newZoom
    const newH = 100 / newZoom
    const ratio = 1 - 1 / (newZoom / zoom)
    setViewBox({ x: viewBox.x + (mx - viewBox.x) * ratio, y: viewBox.y + (my - viewBox.y) * ratio, w: newW, h: newH })
    setZoom(newZoom)
  }

  // 拖拽平移
  const handleMouseDown = (e) => {
    if (e.target.closest('.map-interactive')) return
    setIsPanning(true)
    setPanStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e) => {
    if (!isPanning) return
    const rect = svgRef.current.getBoundingClientRect()
    const dx = ((e.clientX - panStart.x) / rect.width) * viewBox.w
    const dy = ((e.clientY - panStart.y) / rect.height) * viewBox.h
    setViewBox(prev => ({ ...prev, x: prev.x - dx, y: prev.y - dy }))
    setPanStart({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => setIsPanning(false)

  // 重置视图
  const resetView = () => {
    setViewBox({ x: 0, y: 0, w: 100, h: 100 })
    setZoom(1)
    setSelectedArea(null)
  }

  // 点击区域聚焦
  const focusArea = (area) => {
    const padding = 5
    setViewBox({ x: area.x - padding, y: area.y - padding, w: area.w + padding * 2, h: area.h + padding * 2 })
    setZoom(1)
    setSelectedArea(area.id)
  }

  // 筛选人员
  const filteredPersons = MAP_PERSONNEL.filter(p => {
    const matchSearch = !searchText || p.name.includes(searchText) || p.id.includes(searchText)
    const matchDept = filterDept === 'all' || p.dept === filterDept
    return matchSearch && matchDept
  })

  const filteredIds = new Set(filteredPersons.map(p => p.id))

  const areaCounts = {}
  MAP_PERSONNEL.forEach(p => {
    if (p.areaId) areaCounts[p.areaId] = (areaCounts[p.areaId] || 0) + 1
  })

  return (
    <div className="panel center-map">
      <div className="panel-title"><span className="dot cyan" />实时人员定位地图</div>
      {/* 工具栏 */}
      <div className="map-toolbar">
        <div className="map-search">
          <input
            type="text" placeholder="搜索人员姓名/ID..."
            value={searchText} onChange={e => setSearchText(e.target.value)}
            className="map-search-input"
          />
          {searchText && <span className="map-search-clear" onClick={() => setSearchText('')}>✕</span>}
        </div>
        <select className="map-filter" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="all">全部部门</option>
          {DEPARTMENTS.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
        </select>
        <button className={`map-btn ${showTrails ? 'active' : ''}`} onClick={() => setShowTrails(!showTrails)}>
          {showTrails ? '隐藏轨迹' : '显示轨迹'}
        </button>
        <button className="map-btn" onClick={resetView}>重置视图</button>
        <span className="map-zoom-label">缩放: {(zoom * 100).toFixed(0)}%</span>
      </div>
      <div className="map-container"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: isPanning ? 'grabbing' : 'grab' }}
      >
        <svg ref={svgRef} viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`} className="map-svg" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="1" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="heatmap">
              <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ff4d4d" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* 网格线 */}
          {Array.from({ length: 10 }, (_, i) => (i + 1) * 10).map((v) => (
            <g key={v}>
              <line x1={v} y1="0" x2={v} y2="100" stroke="#1a3a5c" strokeWidth="0.15" strokeDasharray="0.5,0.5" />
              <line x1="0" y1={v} x2="100" y2={v} stroke="#1a3a5c" strokeWidth="0.15" strokeDasharray="0.5,0.5" />
            </g>
          ))}
          {/* 区域 */}
          {MAP_AREAS.map((area) => {
            const count = areaCounts[area.id] || 0
            const pct = count / area.capacity
            const isHovered = hoveredArea === area.id
            const isSelected = selectedArea === area.id
            const heatColor = pct > 0.85 ? '#ff4d4d' : pct > 0.6 ? '#ffd000' : '#00ff88'
            return (
              <g key={area.id} className="map-interactive"
                onMouseEnter={() => setHoveredArea(area.id)}
                onMouseLeave={() => setHoveredArea(null)}
                onClick={() => focusArea(area)}
              >
                <rect x={area.x} y={area.y} width={area.w} height={area.h} rx="2"
                  fill={isHovered || isSelected ? `${area.color}18` : `${area.color}08`}
                  stroke={isHovered || isSelected ? area.color : `${area.color}44`}
                  strokeWidth={isHovered || isSelected ? 0.8 : 0.5}
                  style={{ transition: 'all 0.3s ease', cursor: 'pointer' }}
                />
                {/* 热力层 */}
                <ellipse cx={area.x + area.w / 2} cy={area.y + area.h / 2}
                  rx={area.w * 0.4 * pct} ry={area.h * 0.4 * pct}
                  fill={heatColor} opacity={isHovered ? 0.15 : 0.06} />
                <text x={area.x + area.w / 2} y={area.y - 2} textAnchor="middle" fill={area.color} fontSize="2.5" opacity={0.8}>
                  {area.name}
                </text>
                <text x={area.x + area.w / 2} y={area.y + area.h + 4} textAnchor="middle" fill={heatColor} fontSize="2">
                  {count}/{area.capacity}人
                </text>
                {/* 悬浮详情卡 */}
                {isHovered && (
                  <g>
                    <rect x={area.x} y={area.y - 14} width={area.w} height="10" rx="1.5"
                      fill="#0a1628ee" stroke={area.color} strokeWidth="0.3" />
                    <text x={area.x + area.w / 2} y={area.y - 9} textAnchor="middle" fill="#fff" fontSize="2.2" fontWeight="bold">
                      {area.name}
                    </text>
                    <text x={area.x + area.w / 2} y={area.y - 5.5} textAnchor="middle" fill={heatColor} fontSize="1.8">
                      在场 {count}人 | 容量 {area.capacity}人 | 负载 {(pct * 100).toFixed(0)}%
                    </text>
                  </g>
                )}
              </g>
            )
          })}
          {/* 通道 */}
          <line x1="36" y1="32" x2="60" y2="26" stroke="#1a3a5c" strokeWidth="0.8" strokeDasharray="2,1" />
          <line x1="47" y1="42" x2="47" y2="32" stroke="#1a3a5c" strokeWidth="0.8" strokeDasharray="2,1" />
          <line x1="38" y1="60" x2="60" y2="60" stroke="#1a3a5c" strokeWidth="0.8" strokeDasharray="2,1" />
          <line x1="65" y1="38" x2="65" y2="56" stroke="#1a3a5c" strokeWidth="0.8" strokeDasharray="2,1" />
          {/* 定位点脉冲 */}
          {MAP_POINTS.map((p) => {
            const color = p.status === 'overload' ? '#ffd000' : p.status === 'restricted' ? '#ff4d4d' : '#00ff88'
            return (
              <g key={p.id}>
                <circle cx={p.x} cy={p.y} r="3" fill={`${color}22`} className="pulse-ring" />
                <circle cx={p.x} cy={p.y} r="2" fill={`${color}33`} className="pulse-ring delay" />
              </g>
            )
          })}
          {/* 轨迹线 */}
          {showTrails && Object.entries(TRAIL_DATA).map(([id, trail]) => {
            if (selectedPerson && selectedPerson !== id) return null
            if (!filteredIds.has(id)) return null
            const person = MAP_PERSONNEL.find(p => p.id === id)
            if (!person) return null
            const pathD = trail.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`).join(' ')
            return (
              <g key={`trail-${id}`}>
                <path d={pathD} fill="none" stroke={person.color} strokeWidth="0.3" strokeDasharray="1,0.5" opacity="0.6" />
                {trail.map((pt, i) => (
                  <circle key={i} cx={pt[0]} cy={pt[1]} r="0.4" fill={person.color} opacity="0.4" />
                ))}
              </g>
            )
          })}
          {/* 人员点 */}
          {MAP_PERSONNEL.map((p) => {
            const pos = personPositions[p.id] || { x: p.x, y: p.y }
            const isSelected = selectedPerson === p.id
            const isFiltered = !filteredIds.has(p.id)
            const isHighlight = searchText && filteredIds.has(p.id)
            return (
              <g key={p.id} className="map-interactive"
                onClick={(e) => { e.stopPropagation(); onSelectPerson(isSelected ? null : p.id) }}
                style={{ cursor: 'pointer' }}
              >
                {isSelected && (
                  <>
                    <circle cx={pos.x} cy={pos.y} r="3" fill={`${p.color}15`} className="pulse-ring" />
                    <circle cx={pos.x} cy={pos.y} r="2" fill={`${p.color}20`} className="pulse-ring delay" />
                  </>
                )}
                <circle cx={pos.x} cy={pos.y} r={isSelected ? 1.2 : 0.8}
                  fill={p.color}
                  filter={isSelected || isHighlight ? 'url(#glow)' : undefined}
                  opacity={isFiltered ? 0.15 : 1}
                  style={{ transition: 'all 0.3s ease' }}
                />
                {(isSelected || isHighlight) && (
                  <text x={pos.x} y={pos.y - 2} textAnchor="middle" fill={p.color} fontSize="1.8" fontWeight="bold">
                    {p.name}
                  </text>
                )}
                {/* 选中详情卡 */}
                {isSelected && (
                  <g>
                    <rect x={pos.x + 3} y={pos.y - 8} width="24" height="14" rx="1.5"
                      fill="#0a1628ee" stroke={p.color} strokeWidth="0.3" />
                    <text x={pos.x + 15} y={pos.y - 4.5} textAnchor="middle" fill="#fff" fontSize="2.2" fontWeight="bold">{p.name}</text>
                    <text x={pos.x + 15} y={pos.y - 1.5} textAnchor="middle" fill={p.color} fontSize="1.6">{p.id} · {p.dept}</text>
                    <text x={pos.x + 15} y={pos.y + 1.5} textAnchor="middle" fill="#8b9ab5" fontSize="1.4">
                      {MAP_AREAS.find(a => a.id === p.areaId)?.name || '离线'}
                    </text>
                    <circle cx={pos.x + 4.5} cy={pos.y + 4.5} r="0.6" fill={p.color} className="blink" />
                    <text x={pos.x + 6} y={pos.y + 5} fill={p.color} fontSize="1.3">
                      {{ online: '在线', warning: '警告', danger: '危险', offline: '离线' }[p.status]}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
        {/* 图例 + 区域快捷按钮 */}
        <div className="map-legend">
          <span className="legend-item"><i className="legend-dot normal" />正常</span>
          <span className="legend-item"><i className="legend-dot overload" />超限</span>
          <span className="legend-item"><i className="legend-dot restricted" />受限</span>
        </div>
        <div className="map-area-btns">
          {MAP_AREAS.map(a => (
            <button key={a.id} className={`area-btn ${selectedArea === a.id ? 'active' : ''}`}
              onClick={() => focusArea(a)} style={{ '--area-color': a.color }}>
              {a.id}区
            </button>
          ))}
          <button className="area-btn" onClick={resetView}>全景</button>
        </div>
        {/* 缩放提示 */}
        <div className="map-hint">滚轮缩放 · 拖拽平移 · 点击人员查看详情 · 点击区域聚焦</div>
      </div>
    </div>
  )
}

function AlertList() {
  const typeMap = { danger: { icon: '⚠', color: '#ff4d4d', label: '危险' }, warning: { icon: '⚡', color: '#ffd000', label: '警告' }, info: { icon: 'ℹ', color: '#00d4ff', label: '信息' } }
  return (
    <div className="panel alert-panel">
      <div className="panel-title"><span className="dot red" />实时告警</div>
      <div className="alert-list">
        {ALERTS.map((a) => {
          const t = typeMap[a.type]
          return (
            <div key={a.id} className={`alert-item ${a.type}`}>
              <span className="alert-icon" style={{ color: t.color }}>{t.icon}</span>
              <div className="alert-content">
                <div className="alert-msg">{a.msg}</div>
                <div className="alert-meta">
                  <span className="alert-area">{a.area}</span>
                  <span className="alert-time">{a.time}</span>
                </div>
              </div>
              <span className="alert-badge" style={{ background: `${t.color}22`, color: t.color, borderColor: `${t.color}44` }}>{t.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function OnlineStatus() {
  const online = PERSONNEL.filter(p => p.status === 'online').length
  const warning = PERSONNEL.filter(p => p.status === 'warning').length
  const danger = PERSONNEL.filter(p => p.status === 'danger').length
  const offline = PERSONNEL.filter(p => p.status === 'offline').length
  const total = PERSONNEL.length
  return (
    <div className="panel status-panel">
      <div className="panel-title"><span className="dot green" />在线状态</div>
      <div className="status-grid">
        <div className="status-item online">
          <div className="status-num">{online}</div>
          <div className="status-label">在线</div>
        </div>
        <div className="status-item warning">
          <div className="status-num">{warning}</div>
          <div className="status-label">警告</div>
        </div>
        <div className="status-item danger">
          <div className="status-num">{danger}</div>
          <div className="status-label">危险</div>
        </div>
        <div className="status-item offline">
          <div className="status-num">{offline}</div>
          <div className="status-label">离线</div>
        </div>
      </div>
      <div className="status-bar-container">
        <div className="status-bar">
          <div className="status-bar-seg online" style={{ width: `${(online/total)*100}%` }} />
          <div className="status-bar-seg warning" style={{ width: `${(warning/total)*100}%` }} />
          <div className="status-bar-seg danger" style={{ width: `${(danger/total)*100}%` }} />
          <div className="status-bar-seg offline" style={{ width: `${(offline/total)*100}%` }} />
        </div>
      </div>
    </div>
  )
}

function PersonnelList({ selectedPersonId, onSelectPerson }) {
  const statusMap = { online: { color: '#00ff88', label: '在线' }, warning: { color: '#ffd000', label: '警告' }, danger: { color: '#ff4d4d', label: '危险' }, offline: { color: '#5a6a80', label: '离线' } }
  return (
    <div className="panel person-panel">
      <div className="panel-title"><span className="dot" />人员列表</div>
      <div className="person-list">
        {PERSONNEL.map((p) => {
          const s = statusMap[p.status]
          const isActive = selectedPersonId === p.id
          return (
            <div key={p.id} className={`person-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectPerson(isActive ? null : p.id)}
              style={{ cursor: 'pointer' }}>
              <div className="person-avatar" style={{ borderColor: s.color }}>{p.name[0]}</div>
              <div className="person-info">
                <span className="person-name">{p.name}</span>
                <span className="person-dept">{p.dept}</span>
              </div>
              <span className="person-area">{p.area}</span>
              <span className="person-status" style={{ color: s.color, background: `${s.color}15`, borderColor: `${s.color}33` }}>{s.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BottomBar() {
  const maxVal = Math.max(...HOURLY_DATA)
  return (
    <div className="bottom-bar">
      <div className="bottom-left">
        <div className="panel-title"><span className="dot cyan" />24小时人流趋势</div>
        <div className="trend-chart">
          {HOURLY_DATA.map((v, i) => (
            <div key={i} className="trend-col">
              <div className="trend-bar-wrap">
                <div className="trend-bar" style={{ height: `${(v / maxVal) * 100}%` }} />
              </div>
              <span className="trend-label">{i}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bottom-right">
        <div className="mini-stat">
          <div className="mini-stat-value">99.2<span className="mini-unit">%</span></div>
          <div className="mini-stat-label">定位精度</div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-value">&lt;3<span className="mini-unit">s</span></div>
          <div className="mini-stat-label">响应延迟</div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-value">24<span className="mini-unit">h</span></div>
          <div className="mini-stat-label">持续监控</div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-value">142<span className="mini-unit">人</span></div>
          <div className="mini-stat-label">今日峰值</div>
        </div>
      </div>
    </div>
  )
}

// ============ 主组件 ============
function App() {
  const [time, setTime] = useState('')
  const [selectedPersonId, setSelectedPersonId] = useState(null)

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(now.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="app">
      <Header time={time} />
      <div className="stats-bar">
        <StatCard label="在场总人数" value="135" unit="人" icon="👥" trend={2.3} />
        <StatCard label="在线设备" value="128" unit="台" icon="📡" trend={1.1} />
        <StatCard label="告警事件" value="7" unit="条" icon="🔔" trend={-12} />
        <StatCard label="覆盖区域" value="5" unit="个" icon="📍" />
      </div>
      <div className="main-content">
        <div className="left-panel">
          <DeptChart />
          <AreaBars />
        </div>
        <div className="center-panel">
          <CenterMap selectedPersonId={selectedPersonId} onSelectPerson={setSelectedPersonId} />
        </div>
        <div className="right-panel">
          <AlertList />
          <OnlineStatus />
          <PersonnelList selectedPersonId={selectedPersonId} onSelectPerson={setSelectedPersonId} />
        </div>
      </div>
      <BottomBar />
    </div>
  )
}

export default App

import { useState, useEffect } from 'react'
import './App.css'

interface ShoppingItem {
  id: string
  name: string
  quantity: number
  unit: string
  category: string
  checked: boolean
  price?: number
}

const categories = ['全部', '蔬菜水果', '肉禽蛋奶', '粮油调味', '零食饮料', '日用百货', '其他']

const defaultItems: ShoppingItem[] = [
  { id: '1', name: '苹果', quantity: 2, unit: 'kg', category: '蔬菜水果', checked: false, price: 12 },
  { id: '2', name: '牛奶', quantity: 1, unit: '箱', category: '肉禽蛋奶', checked: false, price: 45 },
  { id: '3', name: '鸡蛋', quantity: 30, unit: '个', category: '肉禽蛋奶', checked: true, price: 25 },
  { id: '4', name: '大米', quantity: 5, unit: 'kg', category: '粮油调味', checked: false, price: 35 },
  { id: '5', name: '洗发水', quantity: 1, unit: '瓶', category: '日用百货', checked: false, price: 28 },
]

function App() {
  const [items, setItems] = useState<ShoppingItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unit: '个',
    category: '蔬菜水果',
    price: ''
  })

  useEffect(() => {
    const saved = localStorage.getItem('shoppingList')
    if (saved) {
      setItems(JSON.parse(saved))
    } else {
      setItems(defaultItems)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('shoppingList', JSON.stringify(items))
  }, [items])

  const filteredItems = selectedCategory === '全部' 
    ? items 
    : items.filter(item => item.category === selectedCategory)

  const checkedItems = filteredItems.filter(item => item.checked)
  const uncheckedItems = filteredItems.filter(item => !item.checked)

  const totalPrice = items
    .filter(item => !item.checked && item.price)
    .reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)

  const toggleCheck = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newItem: ShoppingItem = {
      id: editingItem ? editingItem.id : Date.now().toString(),
      name: formData.name,
      quantity: parseFloat(formData.quantity) || 1,
      unit: formData.unit,
      category: formData.category,
      checked: false,
      price: formData.price ? parseFloat(formData.price) : undefined
    }

    if (editingItem) {
      setItems(items.map(item => item.id === editingItem.id ? newItem : item))
      setEditingItem(null)
    } else {
      setItems([...items, newItem])
    }

    setFormData({ name: '', quantity: '', unit: '个', category: '蔬菜水果', price: '' })
    setShowForm(false)
  }

  const handleEdit = (item: ShoppingItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      quantity: item.quantity.toString(),
      unit: item.unit,
      category: item.category,
      price: item.price?.toString() || ''
    })
    setShowForm(true)
  }

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const clearChecked = () => {
    setItems(items.filter(item => !item.checked))
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case '蔬菜水果': return '🥬'
      case '肉禽蛋奶': return '🥩'
      case '粮油调味': return '🍚'
      case '零食饮料': return '🍪'
      case '日用百货': return '🧴'
      default: return '📦'
    }
  }

  const progress = items.length > 0 
    ? Math.round((checkedItems.length / items.length) * 100) 
    : 0

  return (
    <div className="app">
      <header className="header">
        <h1>🛒 购物清单</h1>
        <p className="subtitle">轻松管理您的购物计划</p>
      </header>

      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-number">{items.length}</span>
          <span className="stat-label">总项目</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{checkedItems.length}</span>
          <span className="stat-label">已购</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">¥{totalPrice.toFixed(2)}</span>
          <span className="stat-label">预计花费</span>
        </div>
        <div className="progress-ring">
          <svg viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#3a3a5c"
              strokeWidth="3"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeDasharray={`${progress}, 100`}
            />
          </svg>
          <span className="progress-text">{progress}%</span>
        </div>
      </div>

      <div className="category-tabs">
        {categories.map(cat => (
          <button
            key={cat}
            className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat === '全部' ? '📋' : getCategoryIcon(cat)} {cat}
          </button>
        ))}
      </div>

      <div className="action-bar">
        <button className="add-btn" onClick={() => setShowForm(true)}>
          + 添加商品
        </button>
        {checkedItems.length > 0 && (
          <button className="clear-btn" onClick={clearChecked}>
            清除已购 ({checkedItems.length})
          </button>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingItem ? '编辑商品' : '添加商品'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>商品名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="例如：苹果"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>数量</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.quantity}
                    onChange={e => setFormData({...formData, quantity: e.target.value})}
                    required
                    placeholder="1"
                  />
                </div>
                <div className="form-group">
                  <label>单位</label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                    placeholder="个/kg/瓶"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>分类</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {categories.filter(c => c !== '全部').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>单价 (可选)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-btn">保存</button>
                <button type="button" className="cancel-btn" onClick={() => {
                  setShowForm(false)
                  setEditingItem(null)
                }}>取消</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="items-section">
        {uncheckedItems.length > 0 && (
          <div className="items-group">
            <h3>待购买 ({uncheckedItems.length})</h3>
            <div className="items-list">
              {uncheckedItems.map(item => (
                <div key={item.id} className="item-card">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleCheck(item.id)}
                    />
                    <span className="checkmark"></span>
                  </label>
                  <div className="item-icon">{getCategoryIcon(item.category)}</div>
                  <div className="item-info">
                    <span className="item-name">{item.name}</span>
                    <span className="item-meta">{item.quantity} {item.unit}</span>
                  </div>
                  {item.price && (
                    <span className="item-price">¥{(item.price * item.quantity).toFixed(2)}</span>
                  )}
                  <div className="item-actions">
                    <button onClick={() => handleEdit(item)} className="edit-btn">编辑</button>
                    <button onClick={() => deleteItem(item.id)} className="delete-btn">删除</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {checkedItems.length > 0 && (
          <div className="items-group checked">
            <h3>已购买 ({checkedItems.length})</h3>
            <div className="items-list">
              {checkedItems.map(item => (
                <div key={item.id} className="item-card checked">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleCheck(item.id)}
                    />
                    <span className="checkmark"></span>
                  </label>
                  <div className="item-icon">{getCategoryIcon(item.category)}</div>
                  <div className="item-info">
                    <span className="item-name">{item.name}</span>
                    <span className="item-meta">{item.quantity} {item.unit}</span>
                  </div>
                  <div className="item-actions">
                    <button onClick={() => deleteItem(item.id)} className="delete-btn">删除</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <p>购物清单为空</p>
            <p className="empty-hint">点击"添加商品"开始创建清单</p>
          </div>
        )}
      </div>

      <footer className="footer">
        <p>购物清单 v1.0 | 数据本地存储</p>
      </footer>
    </div>
  )
}

export default App

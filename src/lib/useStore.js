import { useEffect, useState } from 'react'
import { listOrders, listCustomers, getSettings, subscribe, computeStats } from './api.js'

export function useOrders() {
  const [orders, setOrders] = useState(() => listOrders())
  useEffect(() => subscribe(() => setOrders(listOrders())), [])
  return orders
}

export function useCustomers() {
  const [rows, setRows] = useState(() => listCustomers())
  useEffect(() => subscribe(() => setRows(listCustomers())), [])
  return rows
}

export function useSettings() {
  const [s, setS] = useState(() => getSettings())
  useEffect(() => subscribe(() => setS(getSettings())), [])
  return s
}

export function useStats(orders) {
  const [stats, setStats] = useState(() => computeStats(orders))
  useEffect(() => setStats(computeStats(orders)), [orders])
  return stats
}

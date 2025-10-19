"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, X, Filter } from "lucide-react"

interface FilterOptions {
  searchTerm: string
  status: string
  dateFrom: string
  dateTo: string
  priceFrom: string
  priceTo: string
  warehouse: string
  shipper: string
}

interface AdvancedSearchFilterProps {
  onFilter: (filters: FilterOptions) => void
  onReset: () => void
  statusOptions: Array<{ value: string; label: string }>
  warehouseOptions: Array<{ value: string; label: string }>
  shipperOptions: Array<{ value: string; label: string }>
}

export function AdvancedSearchFilter({
  onFilter,
  onReset,
  statusOptions,
  warehouseOptions,
  shipperOptions,
}: AdvancedSearchFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: "",
    status: "all",
    dateFrom: "",
    dateTo: "",
    priceFrom: "",
    priceTo: "",
    warehouse: "all",
    shipper: "all",
  })

  const handleChange = (field: keyof FilterOptions, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleApplyFilter = () => {
    onFilter(filters)
  }

  const handleReset = () => {
    setFilters({
      searchTerm: "",
      status: "all",
      dateFrom: "",
      dateTo: "",
      priceFrom: "",
      priceTo: "",
      warehouse: "all",
      shipper: "all",
    })
    onReset()
  }

  const activeFilterCount = Object.values(filters).filter((v) => v !== "").length

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo mã vận đơn, tên khách hàng, email..."
            value={filters.searchTerm}
            onChange={(e) => handleChange("searchTerm", e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Bộ lọc
          {activeFilterCount > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-chart-1 text-white text-xs font-medium">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {isExpanded && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bộ lọc nâng cao</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <Select value={filters.status} onValueChange={(value) => handleChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Kho vận chuyển</Label>
                <Select value={filters.warehouse} onValueChange={(value) => handleChange("warehouse", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn kho" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {warehouseOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Shipper</Label>
                <Select value={filters.shipper} onValueChange={(value) => handleChange("shipper", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn shipper" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {shipperOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Ngày từ</Label>
                <Input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleChange("dateFrom", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Ngày đến</Label>
                <Input type="date" value={filters.dateTo} onChange={(e) => handleChange("dateTo", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Giá từ (VNĐ)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={filters.priceFrom}
                  onChange={(e) => handleChange("priceFrom", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Giá đến (VNĐ)</Label>
                <Input
                  type="number"
                  placeholder="999999999"
                  value={filters.priceTo}
                  onChange={(e) => handleChange("priceTo", e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-4 border-t">
              <Button variant="outline" onClick={handleReset}>
                <X className="h-4 w-4 mr-2" />
                Xóa bộ lọc
              </Button>
              <Button onClick={handleApplyFilter}>Áp dụng bộ lọc</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

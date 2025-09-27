"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Camera, Trash2, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface ContractItem {
  id: string
  name: string
  quantity: number
  replacementValue: number // Valor de reposição da unidade em reais
  rentalValue?: number // Valor de aluguel (calculado automaticamente)
  photos: string[] // Changed from single photo to multiple photos array
  patrimonyNumber: string
}

interface ContractData {
  contractNumber: string
  // Informações Gerais
  clientName: string
  representative: string
  phone: string
  email: string
  address: string
  startDate: string
  endDate: string
  objective: string

  // Lista de Itens
  items: ContractItem[]

  // Logística
  deliveryAddress: string
  deliveryDate: string
  deliveryTime: string
  returnDate: string
  returnTime: string

  // Assinaturas
  contractor: string
  contracted: string
}

const generateContractNumber = (): string => {
  const lastNumber = localStorage.getItem("lastContractNumber") || "0"
  const nextNumber = (Number.parseInt(lastNumber) + 1).toString().padStart(4, "0")
  localStorage.setItem("lastContractNumber", nextNumber)
  return `CT-${nextNumber}`
}

export default function CreateContract() {
  const router = useRouter()
  const [contractData, setContractData] = useState<ContractData>(() => ({
    contractNumber: generateContractNumber(),
    clientName: "",
    representative: "",
    phone: "",
    email: "",
    address: "",
    startDate: "",
    endDate: "",
    objective: "",
    items: [],
    deliveryAddress: "",
    deliveryDate: "",
    deliveryTime: "",
    returnDate: "",
    returnTime: "",
    contractor: "",
    contracted: "",
  }))

  const addItem = () => {
    const newItem: ContractItem = {
      id: Date.now().toString(),
      name: "",
      quantity: 1,
      replacementValue: 0,
      patrimonyNumber: "",
      photos: [], // Initialize with empty photos array
    }
    setContractData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }))
  }

  const updateItem = (id: string, field: keyof ContractItem, value: any) => {
    setContractData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          if (field === "replacementValue") {
            updatedItem.rentalValue = value / 12
          }
          return updatedItem
        }
        return item
      }),
    }))
  }

  const removeItem = (id: string) => {
    setContractData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }))
  }

  const handlePhotoCapture = (id: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const photoData = e.target?.result as string
        setContractData((prev) => ({
          ...prev,
          items: prev.items.map((item) => {
            if (item.id === id) {
              return {
                ...item,
                photos: [...item.photos, photoData],
              }
            }
            return item
          }),
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removePhoto = (itemId: string, photoIndex: number) => {
    setContractData((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            photos: item.photos.filter((_, index) => index !== photoIndex),
          }
        }
        return item
      }),
    }))
  }

  const handlePreview = () => {
    sessionStorage.setItem("contractData", JSON.stringify(contractData))
    router.push("/preview-contrato")
  }

  const calculateTotal = () => {
    return contractData.items.reduce((total, item) => total + item.quantity * (item.rentalValue || 0), 0)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Criar Novo Contrato</h1>
              <p className="text-sm text-muted-foreground">Contrato Nº: {contractData.contractNumber}</p>
            </div>
          </div>
          <div className="flex items-center">
            <Image
              src="/images/comtel-logo.png"
              alt="COMTEL Climatização"
              width={120}
              height={60}
              className="object-contain"
            />
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Seção A: Informações Gerais */}
          <Card>
            <CardHeader>
              <CardTitle>A) Informações Gerais</CardTitle>
              <CardDescription>Dados do cliente e período de locação</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientName">Cliente / Razão Social</Label>
                  <Input
                    id="clientName"
                    value={contractData.clientName}
                    onChange={(e) => setContractData((prev) => ({ ...prev, clientName: e.target.value }))}
                    placeholder="Nome do cliente ou empresa"
                  />
                </div>
                <div>
                  <Label htmlFor="representative">Representante</Label>
                  <Input
                    id="representative"
                    value={contractData.representative}
                    onChange={(e) => setContractData((prev) => ({ ...prev, representative: e.target.value }))}
                    placeholder="Nome do representante"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={contractData.phone}
                    onChange={(e) => setContractData((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={contractData.email}
                    onChange={(e) => setContractData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="cliente@email.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Endereço Completo</Label>
                <Textarea
                  id="address"
                  value={contractData.address}
                  onChange={(e) => setContractData((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="Rua, número, bairro, cidade, CEP"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">Data de Início</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={contractData.startDate}
                    onChange={(e) => setContractData((prev) => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">Data de Término</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={contractData.endDate}
                    onChange={(e) => setContractData((prev) => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="objective">Objetivo da Locação</Label>
                <Textarea
                  id="objective"
                  value={contractData.objective}
                  onChange={(e) => setContractData((prev) => ({ ...prev, objective: e.target.value }))}
                  placeholder="Descreva o objetivo da locação dos equipamentos"
                />
              </div>
            </CardContent>
          </Card>

          {/* Seção B: Lista de Itens */}
          <Card>
            <CardHeader>
              <CardTitle>B) Lista de Itens/Ferramentas</CardTitle>
              <CardDescription>Adicione os equipamentos que serão locados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {contractData.items.map((item) => (
                <div key={item.id} className="border rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="md:col-span-2">
                      <Label>Nome da Ferramenta/Produto</Label>
                      <Input
                        value={item.name}
                        onChange={(e) => updateItem(item.id, "name", e.target.value)}
                        placeholder="Ex: Martelete Bosch GBH 2-24D"
                      />
                    </div>
                    <div>
                      <Label>Nº Patrimônio</Label>
                      <Input
                        value={item.patrimonyNumber}
                        onChange={(e) => updateItem(item.id, "patrimonyNumber", e.target.value)}
                        placeholder="Ex: PAT-001"
                      />
                    </div>
                    <div>
                      <Label>Quantidade</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, "quantity", Number.parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div>
                      <Label>Reposição da Unidade (R$)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.replacementValue}
                        onChange={(e) =>
                          updateItem(item.id, "replacementValue", Number.parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label>Valor de Aluguel (R$)</Label>
                      <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                        R$ {(item.rentalValue || 0).toFixed(2)} (Reposição ÷ 12)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Fotos do Equipamento</Label>
                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => handlePhotoCapture(item.id, e)}
                          className="hidden"
                          id={`photo-${item.id}`}
                        />
                        <Label htmlFor={`photo-${item.id}`} className="cursor-pointer">
                          <Button type="button" variant="outline" size="sm" asChild>
                            <span>
                              <Camera className="h-4 w-4 mr-2" />
                              Adicionar Foto
                            </span>
                          </Button>
                        </Label>
                      </div>
                    </div>

                    {item.photos.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {item.photos.map((photo, index) => (
                          <div key={index} className="relative w-20 h-20 border rounded overflow-hidden">
                            <img
                              src={photo || "/placeholder.svg"}
                              alt={`${item.name} - Foto ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removePhoto(item.id, index)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-right">
                      <Label>Total</Label>
                      <div className="text-lg font-semibold">
                        R$ {(item.quantity * (item.rentalValue || 0)).toFixed(2)}
                      </div>
                    </div>
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button type="button" variant="outline" onClick={addItem} className="w-full bg-transparent">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Item
              </Button>

              {contractData.items.length > 0 && (
                <div className="text-right text-lg font-bold">Total Geral: R$ {calculateTotal().toFixed(2)}</div>
              )}
            </CardContent>
          </Card>

          {/* Seção C: Logística */}
          <Card>
            <CardHeader>
              <CardTitle>C) Logística</CardTitle>
              <CardDescription>Informações de entrega e devolução</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="deliveryAddress">Endereço de Entrega</Label>
                <Textarea
                  id="deliveryAddress"
                  value={contractData.deliveryAddress}
                  onChange={(e) => setContractData((prev) => ({ ...prev, deliveryAddress: e.target.value }))}
                  placeholder="Endereço onde os equipamentos serão entregues"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="deliveryDate">Data da Entrega</Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    value={contractData.deliveryDate}
                    onChange={(e) => setContractData((prev) => ({ ...prev, deliveryDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="deliveryTime">Hora da Entrega</Label>
                  <Input
                    id="deliveryTime"
                    type="time"
                    value={contractData.deliveryTime}
                    onChange={(e) => setContractData((prev) => ({ ...prev, deliveryTime: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="returnDate">Data da Devolução</Label>
                  <Input
                    id="returnDate"
                    type="date"
                    value={contractData.returnDate}
                    onChange={(e) => setContractData((prev) => ({ ...prev, returnDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="returnTime">Hora da Devolução</Label>
                  <Input
                    id="returnTime"
                    type="time"
                    value={contractData.returnTime}
                    onChange={(e) => setContractData((prev) => ({ ...prev, returnTime: e.target.value }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seção D: Assinaturas */}
          <Card>
            <CardHeader>
              <CardTitle>D) Assinaturas</CardTitle>
              <CardDescription>Identificação das partes do contrato</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="contractor">Contratante</Label>
                  <Input
                    id="contractor"
                    value={contractData.contractor}
                    onChange={(e) => setContractData((prev) => ({ ...prev, contractor: e.target.value }))}
                    placeholder="Nome do contratante"
                  />
                </div>
                <div>
                  <Label htmlFor="contracted">Contratada</Label>
                  <Input
                    id="contracted"
                    value={contractData.contracted}
                    onChange={(e) => setContractData((prev) => ({ ...prev, contracted: e.target.value }))}
                    placeholder="Nome da empresa contratada"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Botão de Pré-visualização */}
          <div className="text-center">
            <Button size="lg" onClick={handlePreview} className="w-full md:w-auto">
              Pré-visualizar Contrato
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

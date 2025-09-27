"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Download, Edit, FileText } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface ContractItem {
  id: string
  name: string
  quantity: number
  replacementValue: number
  rentalValue?: number
  photos: string[] // Updated to support multiple photos
  patrimonyNumber: string
}

interface ContractData {
  contractNumber: string
  clientName: string
  representative: string
  phone: string
  email: string
  address: string
  startDate: string
  endDate: string
  objective: string
  items: ContractItem[]
  deliveryAddress: string
  deliveryDate: string
  deliveryTime: string
  returnDate: string
  returnTime: string
  contractor: string
  contracted: string
}

export default function PreviewContract() {
  const router = useRouter()
  const [contractData, setContractData] = useState<ContractData | null>(null)

  useEffect(() => {
    const data = sessionStorage.getItem("contractData")
    if (data) {
      setContractData(JSON.parse(data))
    } else {
      router.push("/criar-contrato")
    }
  }, [router])

  const calculateTotal = () => {
    if (!contractData) return 0
    return contractData.items.reduce(
      (total, item) => total + item.quantity * (item.rentalValue || item.replacementValue / 12),
      0,
    )
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR")
  }

  const generatePDF = async () => {
    if (!contractData) return

    try {
      // Import pdf-lib dynamically
      const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib")

      // Create a new PDF document
      const pdfDoc = await PDFDocument.create()
      let page = pdfDoc.addPage([595, 842]) // A4 size
      const { width, height } = page.getSize()

      // Load fonts
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

      let yPosition = height - 50
      const margin = 50
      const lineHeight = 20

      // Logo (if available) - positioned at top right
      let logoHeight = 0
      try {
        const logoResponse = await fetch("/images/comtel-logo.png")
        if (logoResponse.ok) {
          const logoBytes = await logoResponse.arrayBuffer()
          const logo = await pdfDoc.embedPng(new Uint8Array(logoBytes))
          const logoDims = logo.scale(0.3)
          logoHeight = logoDims.height

          page.drawImage(logo, {
            x: width - margin - logoDims.width,
            y: yPosition - logoDims.height,
            width: logoDims.width,
            height: logoDims.height,
          })
        }
      } catch (logoError) {
        console.log("Logo not available, continuing without it")
      }

      // Title
      page.drawText("CONTRATO DE LOCAÇÃO DE FERRAMENTAS", {
        x: margin,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0, 0, 0),
      })
      yPosition -= 25

      // Contract number and date on same line, but with proper spacing
      page.drawText(`Contrato Nº: ${contractData.contractNumber}`, {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })

      const currentDate = new Date().toLocaleDateString("pt-BR")
      page.drawText(`Data: ${currentDate}`, {
        x: margin + 250, // Moved to center-left area
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= 25

      // Company info
      page.drawText("COMTEL CLIMATIZAÇÃO", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= 15
      page.drawText("CNPJ: [INSERIR CNPJ]", {
        x: margin,
        y: yPosition,
        size: 10,
        font: font,
      })

      const spaceAfterLogo = Math.max(30, logoHeight - 40)
      yPosition -= spaceAfterLogo

      // Client information
      page.drawText("INFORMAÇÕES DO CLIENTE", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= lineHeight

      const clientInfo = [
        `Cliente: ${contractData.clientName}`,
        `Representante: ${contractData.representative}`,
        `Telefone: ${contractData.phone}`,
        `E-mail: ${contractData.email}`,
        `Endereço: ${contractData.address}`,
        `Período: ${formatDate(contractData.startDate)} a ${formatDate(contractData.endDate)}`,
        `Objetivo: ${contractData.objective}`,
      ]

      clientInfo.forEach((info) => {
        page.drawText(info, {
          x: margin,
          y: yPosition,
          size: 10,
          font: font,
        })
        yPosition -= lineHeight
      })

      yPosition -= 10

      // Items
      page.drawText("ITENS LOCADOS", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= lineHeight

      page.drawText("Item", { x: margin, y: yPosition, size: 10, font: boldFont })
      page.drawText("Patrimônio", { x: margin + 140, y: yPosition, size: 10, font: boldFont })
      page.drawText("Qtd", { x: margin + 220, y: yPosition, size: 10, font: boldFont })
      page.drawText("Reposição", { x: margin + 250, y: yPosition, size: 10, font: boldFont })
      page.drawText("Aluguel", { x: margin + 320, y: yPosition, size: 10, font: boldFont })
      page.drawText("Total", { x: margin + 380, y: yPosition, size: 10, font: boldFont })
      yPosition -= lineHeight

      // Draw line
      page.drawLine({
        start: { x: margin, y: yPosition + 5 },
        end: { x: width - margin, y: yPosition + 5 },
        thickness: 1,
        color: rgb(0, 0, 0),
      })
      yPosition -= 5

      // Items data
      for (const item of contractData.items) {
        const rentalValue = item.rentalValue || item.replacementValue / 12
        const total = item.quantity * rentalValue

        page.drawText(item.name.substring(0, 20), { x: margin, y: yPosition, size: 9, font: font })
        page.drawText(item.patrimonyNumber || "-", { x: margin + 140, y: yPosition, size: 9, font: font })
        page.drawText(item.quantity.toString(), { x: margin + 220, y: yPosition, size: 9, font: font })
        page.drawText(`R$ ${item.replacementValue.toFixed(2)}`, { x: margin + 250, y: yPosition, size: 9, font: font })
        page.drawText(`R$ ${rentalValue.toFixed(2)}`, { x: margin + 320, y: yPosition, size: 9, font: font })
        page.drawText(`R$ ${total.toFixed(2)}`, { x: margin + 380, y: yPosition, size: 9, font: font })
        yPosition -= lineHeight
      }

      // Total
      yPosition -= 10
      page.drawText(`TOTAL GERAL: R$ ${calculateTotal().toFixed(2)}`, {
        x: margin + 250,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= 30

      // Logistics
      page.drawText("LOGÍSTICA", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= lineHeight

      const logisticsInfo = [
        `Endereço de Entrega: ${contractData.deliveryAddress}`,
        `Entrega: ${formatDate(contractData.deliveryDate)} às ${contractData.deliveryTime}`,
      ]

      logisticsInfo.forEach((info) => {
        page.drawText(info, {
          x: margin,
          y: yPosition,
          size: 10,
          font: font,
        })
        yPosition -= lineHeight
      })

      page.drawText(`Devolução: ____/____/______ às __:__`, {
        x: margin,
        y: yPosition,
        size: 10,
        font: font,
      })
      yPosition -= 40

      const itemsWithPhotos = contractData.items.filter((item) => item.photos && item.photos.length > 0)

      if (itemsWithPhotos.length > 0) {
        // Check if we need a new page for photos
        if (yPosition < 300) {
          page = pdfDoc.addPage([595, 842])
          yPosition = height - 50
        }

        page.drawText("FOTOS DOS EQUIPAMENTOS", {
          x: margin,
          y: yPosition,
          size: 12,
          font: boldFont,
        })
        yPosition -= 30

        for (const item of itemsWithPhotos) {
          for (let photoIndex = 0; photoIndex < item.photos.length; photoIndex++) {
            const photo = item.photos[photoIndex]

            // Check if we need a new page
            if (yPosition < 250) {
              page = pdfDoc.addPage([595, 842])
              yPosition = height - 50
            }

            try {
              const base64Data = photo.split(",")[1]
              const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0))

              let image
              if (photo.includes("data:image/png")) {
                image = await pdfDoc.embedPng(imageBytes)
              } else if (photo.includes("data:image/jpeg") || photo.includes("data:image/jpg")) {
                image = await pdfDoc.embedJpg(imageBytes)
              } else {
                try {
                  image = await pdfDoc.embedPng(imageBytes)
                } catch {
                  image = await pdfDoc.embedJpg(imageBytes)
                }
              }

              const maxWidth = (width - 2 * margin) / 2 // Half page width
              const maxHeight = 200
              const imageDims = image.scale(1)

              let imageWidth = imageDims.width
              let imageHeight = imageDims.height

              // Scale to fit within max dimensions while maintaining aspect ratio
              if (imageWidth > maxWidth) {
                imageHeight = (imageHeight * maxWidth) / imageWidth
                imageWidth = maxWidth
              }
              if (imageHeight > maxHeight) {
                imageWidth = (imageWidth * maxHeight) / imageHeight
                imageHeight = maxHeight
              }

              page.drawImage(image, {
                x: margin,
                y: yPosition - imageHeight,
                width: imageWidth,
                height: imageHeight,
              })

              yPosition -= imageHeight + 10

              page.drawText(`${item.name}`, {
                x: margin,
                y: yPosition,
                size: 10,
                font: boldFont,
              })
              yPosition -= 15
              page.drawText(`Patrimônio: ${item.patrimonyNumber || "N/A"}`, {
                x: margin,
                y: yPosition,
                size: 9,
                font: font,
              })
              yPosition -= 30
            } catch (imageError) {
              console.error("Error embedding image:", imageError)
              page.drawText(`[Erro ao carregar imagem: ${item.name}]`, {
                x: margin,
                y: yPosition,
                size: 9,
                font: font,
              })
              yPosition -= 20
            }
          }
        }
      }

      if (yPosition < 200) {
        page = pdfDoc.addPage([595, 842])
        yPosition = height - 50
      }

      yPosition -= 20
      page.drawText("OBSERVAÇÃO IMPORTANTE:", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
        color: rgb(0.8, 0, 0), // Red color for emphasis
      })
      yPosition -= 20

      const observationText =
        "OBS: O contratante está ciente de que, caso a ferramenta seja danificada antes de cumprir 1 ano de uso, será necessário realizar o pagamento do valor unitário da ferramenta."

      // Split long text into multiple lines
      const words = observationText.split(" ")
      let currentLine = ""
      const maxLineWidth = width - 2 * margin

      for (const word of words) {
        const testLine = currentLine + (currentLine ? " " : "") + word
        const textWidth = font.widthOfTextAtSize(testLine, 10)

        if (textWidth > maxLineWidth && currentLine) {
          page.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: 10,
            font: font,
          })
          yPosition -= 15
          currentLine = word
        } else {
          currentLine = testLine
        }
      }

      if (currentLine) {
        page.drawText(currentLine, {
          x: margin,
          y: yPosition,
          size: 10,
          font: font,
        })
        yPosition -= 30
      }

      // Signatures
      page.drawText("ASSINATURAS", {
        x: margin,
        y: yPosition,
        size: 12,
        font: boldFont,
      })
      yPosition -= 40

      // Signature lines
      page.drawLine({
        start: { x: margin, y: yPosition },
        end: { x: margin + 200, y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0),
      })

      page.drawLine({
        start: { x: margin + 250, y: yPosition },
        end: { x: margin + 450, y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0),
      })

      yPosition -= 15

      page.drawText(`Contratante: ${contractData.contractor}`, {
        x: margin,
        y: yPosition,
        size: 10,
        font: font,
      })

      page.drawText(`Contratada: ${contractData.contracted}`, {
        x: margin + 250,
        y: yPosition,
        size: 10,
        font: font,
      })

      // Generate PDF bytes
      const pdfBytes = await pdfDoc.save()

      // Download PDF
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `contrato-${contractData.contractNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Erro ao gerar PDF. Tente novamente.")
    }
  }

  if (!contractData) {
    return <div>Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/criar-contrato">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Pré-visualização do Contrato</h1>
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

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Contract Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Resumo do Contrato
              </CardTitle>
              <CardDescription>
                Contrato Nº: {contractData.contractNumber} | Data: {new Date().toLocaleDateString("pt-BR")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Client Info */}
              <div>
                <h3 className="font-semibold mb-2">Informações do Cliente</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <p>
                    <strong>Cliente:</strong> {contractData.clientName}
                  </p>
                  <p>
                    <strong>Representante:</strong> {contractData.representative}
                  </p>
                  <p>
                    <strong>Telefone:</strong> {contractData.phone}
                  </p>
                  <p>
                    <strong>E-mail:</strong> {contractData.email}
                  </p>
                  <p className="md:col-span-2">
                    <strong>Endereço:</strong> {contractData.address}
                  </p>
                  <p>
                    <strong>Início:</strong> {formatDate(contractData.startDate)}
                  </p>
                  <p>
                    <strong>Término:</strong> {formatDate(contractData.endDate)}
                  </p>
                  <p className="md:col-span-2">
                    <strong>Objetivo:</strong> {contractData.objective}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-2">Itens Locados</h3>
                <div className="space-y-3">
                  {contractData.items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex items-start gap-4">
                        {item.photos.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {item.photos.map((photo, index) => (
                              <div key={index} className="w-16 h-16 border rounded overflow-hidden flex-shrink-0">
                                <img
                                  src={photo || "/placeholder.svg"}
                                  alt={`${item.name} - Foto ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Patrimônio: {item.patrimonyNumber || "N/A"} | Qtd: {item.quantity} | Reposição: R${" "}
                            {item.replacementValue.toFixed(2)} | Aluguel: R${" "}
                            {(item.rentalValue || item.replacementValue / 12).toFixed(2)}
                          </p>
                          {item.photos.length > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.photos.length} foto{item.photos.length > 1 ? "s" : ""} anexada
                              {item.photos.length > 1 ? "s" : ""}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          R$ {(item.quantity * (item.rentalValue || item.replacementValue / 12)).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-right mt-4">
                  <p className="text-lg font-bold">Total Geral: R$ {calculateTotal().toFixed(2)}</p>
                </div>
              </div>

              {/* Logistics */}
              <div>
                <h3 className="font-semibold mb-2">Logística</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <p className="md:col-span-2">
                    <strong>Endereço de Entrega:</strong> {contractData.deliveryAddress}
                  </p>
                  <p>
                    <strong>Entrega:</strong> {formatDate(contractData.deliveryDate)} às {contractData.deliveryTime}
                  </p>
                  <p>
                    <strong>Devolução:</strong> ____/____/______ às __:__
                  </p>
                </div>
              </div>

              {/* Signatures */}
              <div>
                <h3 className="font-semibold mb-2">Assinaturas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <p>
                    <strong>Contratante:</strong> {contractData.contractor}
                  </p>
                  <p>
                    <strong>Contratada:</strong> {contractData.contracted}
                  </p>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold mb-2 text-red-800">Observação Importante</h3>
                <p className="text-sm text-red-700">
                  OBS: O contratante está ciente de que, caso a ferramenta seja danificada antes de cumprir 1 ano de
                  uso, será necessário realizar o pagamento do valor unitário da ferramenta.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/criar-contrato">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                <Edit className="h-4 w-4 mr-2" />
                Editar Contrato
              </Button>
            </Link>
            <Button size="lg" onClick={generatePDF} className="w-full sm:w-auto">
              <Download className="h-4 w-4 mr-2" />
              Gerar PDF e Baixar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Hammer, FileText, Camera } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Hammer className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">ToolRent Pro</h1>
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

        {/* Main Content */}
        <div className="text-center mb-12">
          <p className="text-muted-foreground text-lg">
            Sistema de contratos para locação de ferramentas e materiais de construção
          </p>
        </div>

        {/* Main Action */}
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2">
                <FileText className="h-6 w-6" />
                Bem-vindo ao ToolRent Pro
              </CardTitle>
              <CardDescription>Crie contratos profissionais de locação com fotos e relatórios em PDF</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                <div className="flex flex-col items-center gap-2">
                  <FileText className="h-8 w-8 text-primary" />
                  <span>Contratos Profissionais</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Camera className="h-8 w-8 text-primary" />
                  <span>Fotos dos Equipamentos</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Hammer className="h-8 w-8 text-primary" />
                  <span>Gestão Completa</span>
                </div>
              </div>

              <Link href="/criar-contrato">
                <Button size="lg" className="w-full md:w-auto">
                  <FileText className="mr-2 h-5 w-5" />
                  Criar Novo Contrato
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

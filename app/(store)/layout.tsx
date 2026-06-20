import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow bg-gray-50 pb-16 md:pb-0">{children}</main>
      <Footer />
    </div>
  )
}

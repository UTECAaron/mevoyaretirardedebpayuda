import Card from '@/components/common/card'

interface StatsCardProps {
  title: string
  value: number | string
  icon: React.ReactNode
  color?: 'primary' | 'accent' | 'warning' | 'destructive'
}

export default function StatsCard({ title, value, icon, color = 'primary' }: StatsCardProps) {
  const colorClasses = {
    primary: 'bg-primary/10 text-primary',
    accent: 'bg-accent/10 text-accent',
    warning: 'bg-yellow-500/10 text-yellow-500',
    destructive: 'bg-destructive/10 text-destructive',
  }

  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground mb-1">{title}</p>
        <p className="text-3xl font-bold text-foreground">{value}</p>
      </div>
      <div className={`p-4 rounded-lg ${colorClasses[color]}`}>{icon}</div>
    </Card>
  )
}

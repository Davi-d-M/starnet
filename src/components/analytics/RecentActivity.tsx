import { CreditCard, UserPlus } from "lucide-react"

export function RecentActivity({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground italic">
        <p>No recent activity.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {data.map((item, index) => (
        <div key={index} className="flex items-center">
          <div className={`p-2 rounded-full mr-4 ${item.type === 'payment' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
            {item.type === 'payment' ? <CreditCard size={16} /> : <UserPlus size={16} />}
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-medium leading-none">
              {item.userName}
            </p>
            <p className="text-xs text-muted-foreground">
              {item.type === 'payment' ? `Paid Ksh ${item.amount}` : 'Joined the network'}
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            {new Date(item.date).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  )
}

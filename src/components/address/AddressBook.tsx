import { useState } from 'react'
import { MapPinPlus, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { useAddresses } from '@/hooks/useShop'
import { useAuthStore } from '@/store/authStore'
import type { Address } from '@/types/cart'
import { AddressCard } from './AddressCard'
import { AddressForm } from './AddressForm'

/** Profile section to add, edit, remove and pick the main shipping address. */
export function AddressBook() {
  const book = useAddresses()
  const user = useAuthStore((s) => s.user)!
  // 'new' = adding an address, an id = editing that address
  const [editing, setEditing] = useState<'new' | string | null>(null)

  const save = (values: Omit<Address, 'id'>, makePrimary: boolean) => {
    book.save(editing && editing !== 'new' ? { ...values, id: editing } : values, makePrimary)
    toast.success(editing === 'new' ? 'Address added' : 'Address updated')
    setEditing(null)
  }

  const editingAddress = book.addresses.find((a) => a.id === editing)

  return (
    <section id="addresses" className="scroll-mt-24">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Addresses</h2>
        {editing === null && book.addresses.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => setEditing('new')}>
            <Plus className="size-4" /> Add address
          </Button>
        )}
      </div>

      {editing !== null ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 font-semibold">{editing === 'new' ? 'New address' : 'Edit address'}</h3>
          <AddressForm
            key={editing}
            initial={editingAddress ?? { recipient: `${user.firstName} ${user.lastName}`.trim(), phone: user.phone }}
            hidePrimaryToggle={book.addresses.length === 0 || editing === book.primaryId}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </div>
      ) : book.addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <MapPinPlus className="mx-auto size-8 text-slate-400" />
          <p className="mt-3 text-sm text-slate-500">No saved addresses yet. Add one now to check out faster.</p>
          <Button size="sm" className="mt-4" onClick={() => setEditing('new')}>
            Add address
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {book.addresses.map((a) => {
            const isPrimary = a.id === book.primaryId
            return (
              <li key={a.id}>
                <AddressCard
                  address={a}
                  primary={isPrimary}
                  selected={isPrimary}
                  className="h-full bg-white dark:bg-slate-900"
                  actions={
                    <>
                      <Button variant="outline" size="sm" onClick={() => setEditing(a.id)}>
                        Edit
                      </Button>
                      {!isPrimary && (
                        <Button variant="ghost" size="sm" onClick={() => book.setPrimary(a.id)}>
                          Set as main
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600"
                        onClick={() => {
                          book.remove(a.id)
                          toast('Address removed', {
                            action: { label: 'Undo', onClick: () => book.save(a, isPrimary) },
                          })
                        }}
                      >
                        Remove
                      </Button>
                    </>
                  }
                />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default function EmptyState({message}: {message?: string}) {
    return (
        <div className="text-center py-12 px-4 border-2 border-dashed rounded-lg">
            <h2 className="text-2xl font-semibold mb-4">{message || "No items to display"}</h2>
        </div>
    )
}
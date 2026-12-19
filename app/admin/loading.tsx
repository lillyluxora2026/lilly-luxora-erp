export default function AdminLoading() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="h-7 w-40 bg-gray-200 rounded" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="h-4 w-24 bg-gray-200 rounded" />
                        <div className="h-8 w-28 bg-gray-200 rounded mt-3" />
                    </div>
                ))}
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-72" />
        </div>
    );
}

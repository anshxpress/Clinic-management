export default function LoadingSpinner() {
  return (
    <tr>
      <td colSpan={6} className="py-6">
        <div className="w-full flex items-center justify-center gap-3 text-gray-600">
          <span
            className="animate-spin h-6 w-6 border-4 border-gray-300 border-t-[#2b91e5] rounded-full"
          />
          <span className="text-sm font-medium tracking-wide">
            Loading...
          </span>
        </div>
      </td>
    </tr>
  );
}

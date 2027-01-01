export default function ElementNotFound({title="Entry"}:{title: string}){
    return (
        <tr>
            <td colSpan={6} className="text-center py-8 text-gray-400">
                No {title} found.
            </td>
        </tr>
    )
}
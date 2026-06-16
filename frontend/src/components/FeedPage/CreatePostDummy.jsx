import { ImagePlus } from 'lucide-react'
import { Link } from 'react-router-dom'

const CreatePostDummy = () => {
    return (
        <div>
            <Link to='/post/create' >
                <div className="mx-auto max-w-154 rounded-lg border text-white border-slate-800 bg-slate-900 p-2 md:p-4 shadow-xl overflow-hidden">
                    <div
                        className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-indigo-500 text-slate-400"
                    >
                        Start a post
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <label className="flex  items-center gap-2 text-sm text-slate-400 hover:text-indigo-400">
                            <ImagePlus size={18} />
                            Add Image

                        </label>

                        <div
                            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold hover:bg-indigo-500"
                        >
                            Post
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    )
}

export default CreatePostDummy

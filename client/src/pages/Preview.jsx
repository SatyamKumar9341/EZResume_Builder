import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ResumePreview from '../components/ResumePreview'
import Loader from '../components/Loader'
import { ArrowLeftIcon, Download, Share2 } from 'lucide-react'
import api from '../configs/api'
import toast from 'react-hot-toast'

const Preview = () => {

  const { resumeId } = useParams()

  const [isLoading, setIsLoading] = useState(true)
  const [resumeData, setResumeData] = useState(null)

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: resumeData?.title || 'My Resume', url });
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); toast.success('Resume link copied.'); }
      else window.prompt('Copy your resume link:', url);
    } catch (error) { if (error?.name !== 'AbortError') toast.error('Unable to share this link.'); }
  };

  const loadResume = async () => {
    try {
      const { data } = await api.get('/api/resumes/public/' + resumeId)
      setResumeData(data.resume)
    } catch (error) {
      console.log(error.message);
    }finally{
      setIsLoading(false)
    }
  }

  useEffect(()=>{
    loadResume()
  }, [])


  return resumeData ? (
    <div className='public-preview-shell'>
      <div className='preview-toolbar max-w-3xl mx-auto flex items-center justify-between mb-5'>
        <Link to='/' className='inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white'><ArrowLeftIcon size={16}/> Back to home</Link>
        <div className='flex gap-2'><button onClick={handleShare} className='preview-action'><Share2 size={15}/> Share</button><button onClick={() => window.print()} className='preview-action'><Download size={15}/> Download / Print</button></div>
      </div>
      <div className='max-w-3xl mx-auto py-2'>
        <ResumePreview data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color} classes='py-4 bg-white' />
      </div>
    </div>
  ) : (
    <div>
      {isLoading ? <Loader /> : (
        <div className='flex flex-col items-center justify-center h-screen'>
          <p className='text-center text-6xl text-slate-400 font-medium'>Resume not found</p>
          <a href="/" className='mt-6 bg-green-500 hover:bg-green-600 text-white rounded-full px-6 h-9 m-1 ring-offset-1 ring-1 ring-green-400 flex items-center transition-colors'>
            <ArrowLeftIcon className='mr-2 size-4' />
            go to home page
          </a>
        </div>
      )}
    </div>
  )
}

export default Preview

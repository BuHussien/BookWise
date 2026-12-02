import React from 'react'
interface IProps {
  type: "image" | "video";
  accept: string;
  placeholder: string;
  folder: string;
  variant: "dark" | "light";
  value?: string;
  onFileChange: (filePath: string) => void;
}
const FileUpload = ({ type, accept, placeholder, folder, variant, value, onFileChange }: IProps) => {
  return (
    <div>ss</div>
  )
}

export default FileUpload
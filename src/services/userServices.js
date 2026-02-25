import Axios from "./api"

let register = (data) => {
    return Axios.post('/auth/register', data, {
        headers: { 'Accept': 'application/json' }
    })
}

let loginRequest = (email, password)=>{

    return Axios.post('/auth/login', {email, password})
}

let logout = ()=>{

    return Axios.get('/auth/logout')

}

let me = () => {
    return Axios.get('/auth/me')
}


let updateProfile = (id)=>{

    return Axios.put(`/update-profile/${id}`)
}

let convertFile = (file, conversionType) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('conversion_type', conversionType)

    return Axios.post('/files/convert', formData, {
        // headers: { 'Content-Type': 'multipart/form-data', },
        responseType: 'blob' // 👈 important pour recevoir le fichier binaire
    })
}

const uploadAndClean = (file) => {
    const formData = new FormData()
    formData.append('file', file)

    return Axios.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}

const downloadCleaned = (file) => {
    const formData = new FormData()
    formData.append('file', file)

    return Axios.post('/files/download', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob'
    })
}

export const userService = {
    register,
    loginRequest,
    logout,
    me,
    updateProfile,
    convertFile,
    uploadAndClean,
    downloadCleaned
}
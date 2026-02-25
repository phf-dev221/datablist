import Axios from "./api"

const getHistory = () => {
    return Axios.get('/history/')
}

const getChartData = () => Axios.get('/history/chart')

const diagnose = (file) => {
    const formData = file instanceof FormData ? file : new FormData()
    if (!(file instanceof FormData)) formData.append('file', file)

    return Axios.post('/files/diagnose', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
}

export const historyService = { getHistory, getChartData, diagnose }

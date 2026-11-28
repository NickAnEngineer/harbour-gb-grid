var dataNames = ["BIOMASS", "CCGT", "COAL", "INTELEC", "INTFR", "INTEW", "INTGRNL", "INTIFA2", "INTIRL", "INTNED", "INTNEM", "INTNSL", "INTVKL", "NPSHYD", "NUCLEAR", "OCGT", "OIL", "OTHER", "PS", "WIND"]
var friendlyNames = ["Biomass", "Gas", "Coal", "ElecLink", "France", "Ireland", "Greenlink", "IFA2", "Ireland", "Netherlands", "Belgium", "North Sea Link", "Denmark", "Hydro", "Nuclear", "Gas", "Oil", "Other", "Hydro", "Wind"]
var secondaryNames = ["", "CCGT", "", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Interconnect", "Non Pumped", "", "OCGT", "", "", "Pumped", ""]
var zeroCarbonSource = [false, false, false, false, false, false, false, false, false, false, false, false, false, true, true, false, false, false, true, true]
var nameCount = 20

var totalGeneration = 0
var percentZeroCarbon = 0

function compareGeneration(a, b) {
    return b['generation'] - a['generation']
}

function compareName(a, b) {
    var aName = a['name'].toLowerCase()
    var bName = b['name'].toLowerCase()
    var compareResult = aName.localeCompare(bName)
    return compareResult
}

function sortModel(sort) {
    if (sort === 0)
        ListModelHelpers.listModelSort(generationModel, compareName)
    else if (sort === 1)
        ListModelHelpers.listModelSort(generationModel, compareGeneration)
}

function setDataInModel(fuelType, generation) {
    // dont show 0's
    if (generation === 0)
        return

    // find name
    var friendlyName = ""
    var secondaryName = ""
    for (var i = 0; i < nameCount; i++) {
        if (dataNames[i] === fuelType) {
            friendlyName = friendlyNames[i]
            secondaryName = secondaryNames[i]
        }
    }

    // find and update the data
    var found = false
    for (i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        if (item.fuelType === fuelType) {
            generationModel.setProperty(i, "generation", generation)
            generationModel.setProperty(i, "touched", true)
            console.log("Updating " + fuelType)
            found = true
        }
    }
    // insert if we don't find
    if (!found)
        generationModel.insert(0, {
                                   "fuelType": fuelType,
                                   "name": friendlyName,
                                   "secondaryName": secondaryName,
                                   "generation": generation,
                                   "touched": true
                               })
}

// delete anything we didn't get new data for this time round
function cleanModel() {
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        if (!item.touched) {
            generationModel.remove(i)
            i = 0
        }
    }

    for (i = 0; i < generationModel.count; i++)
        generationModel.setProperty(i, "touched", false)
}

function updateTotalGeneration() {
    var runningTotal = 0
    var runningZeroCarbon = 0
    for (var i = 0; i < generationModel.count; i++) {
        var item = generationModel.get(i)
        runningTotal += item.generation
        for (var j = 0; j < nameCount; j++) {
            if (dataNames[j] === item.fuelType && zeroCarbonSource[j])
                runningZeroCarbon += item.generation
        }
    }
    totalGeneration = runningTotal
    coverGenerationText = runningTotal
    percentZeroCarbon = Math.round((runningZeroCarbon / runningTotal) * 100)
    coverZeroCarbonText = percentZeroCarbon
}

function getData() {
    getGenerationData()
    getCarbonIntensity()
    getIntensityForecastData()
}

function getGenerationData() {
    var nowTs = Date.now()
    var endTime = nowTs - (nowTs % (5 * 60 * 1000))
    var startTime = endTime - (5 * 60 * 1000)
    var startDate = new Date(startTime)
    var endDate = new Date(endTime)
    var startString = startDate.toISOString()
    var endString = endDate.toISOString()
    var url = "https://data.elexon.co.uk/bmrs/api/v1/generation/outturn/summary?startTime="
            + startString + "&endTime=" + endString + "&includeNegativeGeneration=true&format=json"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            if (responseJSON[0] === undefined) {
                console.error("response undefined !!!")
                console.error(httpReq.statusText)
            }
            var data = responseJSON[0]['data']
            for (var x = 0; x < data.length; x++) {
                var item = data[x]
                setDataInModel(item['fuelType'], item['generation'])
            }
            cleanModel()
            updateTotalGeneration()
            sortModel(currentSortConfig.value)
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

function getCarbonIntensity() {
    var url = "https://api.carbonintensity.org.uk/intensity"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON['data'][0]['intensity']['actual']
            intensityLabel.text = data
            coverCarbonIntensityText = data
            console.log("Got carbon intensity")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

function getIntensityForecastData() {
    var nowTs = new Date()
    var timeString = nowTs.toISOString()
    var url = "https://api.carbonintensity.org.uk/intensity/" + timeString + "/fw24h"

    var httpReq = new XMLHttpRequest()
    httpReq.onreadystatechange = function () {
        if (httpReq.readyState === XMLHttpRequest.DONE
                && httpReq.status === 200) {
            var responseJSON = JSON.parse(httpReq.responseText)
            var data = responseJSON['data']
            if (data.length > 0) {
                forecastListModel.clear()
                for (var x = 0; x < data.length; x++) {
                    var item = data[x]
                    var fromTime = new Date(item['from'])
                    var toTime = new Date(item['to'])
                    var fromHours = fromTime.getHours(
                                ) === 0 ? "00" : fromTime.getHours()
                    var fromMins = fromTime.getMinutes(
                                ) === 0 ? "00" : fromTime.getMinutes()
                    var toHours = toTime.getHours(
                                ) === 0 ? "00" : toTime.getHours()
                    var toMins = toTime.getMinutes(
                                ) === 0 ? "00" : toTime.getMinutes()
                    var timeRangeString = fromHours + ":" + fromMins + " - "
                            + toHours + ":" + toMins
                    var intensity = item['intensity']

                    forecastListModel.append({
                                                 "timeRange": timeRangeString,
                                                 "intensity": intensity['forecast']
                                             })
                }
            }
            console.log("Got carbon intensity forecast")
        }
    }
    httpReq.open("GET", url, true)
    httpReq.send()
}

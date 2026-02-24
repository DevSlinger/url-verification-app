const urlTextElement = document.getElementById('urlText');
const urlValidationResultElement = document.getElementById('urlValidationResult');
const urlExistenceResultElement = document.getElementById('urlExistenceResult');

if (!urlTextElement || !urlValidationResultElement || !urlExistenceResultElement) {
  throw new Error('DOM elements are missing.');
}
// Mock server URL existence check at client side.
function mockServerUrlExistenceCheck(url){
    const acceptableUrls = {
        'https://www.tuta.com/Onboarding/' : 'folder',
        'https://www.tuta.com/Onboarding/EmployeeGuide.txt' : 'file',
        'https://www.tuta-intranet.com/Departments/' : 'folder',
        'https://www.tuta-intranet.com/Departments/Legal_NDA.pdf' : 'file'
    }

    return new Promise((resolve) => {
        setTimeout(() => {
            const urlType = acceptableUrls[url];
            if(urlType) {
                resolve({ urlExists: true, urlType: urlType });
            } else {
                resolve({ urlExists: false, urlType: null });
            }
        }, 500);
    });
}

// Throttle to run immediately for the first time, then run again at trailing with latest arguments.
function throttle(functionCall, delay) {
    let timeout = null;
    let latestArgs = null;

    return (...args) => {
        if (!timeout) {
            // Leading call
            functionCall(...args);

            timeout = setTimeout(() => {
                timeout = null;

                // If something was called during delay, run once more
                if (latestArgs) {
                    functionCall(...latestArgs);
                    latestArgs = null;
                }
            }, delay);

        } else {
            // Save latest call during blocked period
            latestArgs = args;
        }
    };
}

// Prevent old async responses from overwriting latest input
let latestRequestId = 0;

async function checkUrlExistence(url, currentRequestId) {

    try {
        const serverResponse = await mockServerUrlExistenceCheck(url);
        
        //verify if current request id is the latest. 
        if (currentRequestId !== latestRequestId) {
            return;
        }    

        if (serverResponse.urlExists) {
            urlExistenceResultElement.textContent =
                `URL exists and is of type ${serverResponse.urlType}`;
        } else {
            urlExistenceResultElement.textContent = 'URL does not exist';
        }
    }catch(error) {

        //verify if current request id is the latest. Since, older response throws error then we need to verify if it is thrown latest response else ignore the error.
        if (currentRequestId !== latestRequestId) {
            return;
        }  
        urlExistenceResultElement.textContent = 'URL existence check failed due to error';
    }
}

const throttledCheckUrlExistence = throttle((url, currentRequestId) => {
    checkUrlExistence(url, currentRequestId);
}, 700);


urlTextElement.addEventListener('input', ()=> {
    const urlTextValue = urlTextElement.value;
    const trimmedUrlText = urlTextValue.trim();
    const currentRequestId = ++latestRequestId; //currentRequestId increments for every input change.

    if(trimmedUrlText.length === 0) {
        urlValidationResultElement.textContent = '';
        urlExistenceResultElement.textContent = '';
        return;
    } 

    let parseUrlText;

    try {
        parseUrlText = new URL(trimmedUrlText);
    } catch (error) {
        urlValidationResultElement.textContent = 'URL provided is not valid';
        urlExistenceResultElement.textContent = '';
        return;
    }

    urlValidationResultElement.textContent = 'URL provided is valid.';
    urlExistenceResultElement.textContent = '';
    
    const parsedUrlString = parseUrlText.toString();

    throttledCheckUrlExistence(parsedUrlString, currentRequestId);
});





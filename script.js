let currentRowIndex = null;
let stream = null;
let rowCounter = 0;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    addNewRow();
    setupEventListeners();
});

function setupEventListeners() {
    // Add row button
    document.getElementById('addRowBtn').addEventListener('click', addNewRow);
    
    // Profit button
    document.getElementById('profitBtn').addEventListener('click', showProfit);
    
    // Notes button
    document.getElementById('notesBtn').addEventListener('click', showMonthlyProfit);
    
    // About button
    document.getElementById('aboutBtn').addEventListener('click', showAbout);
    
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    });
}

function addNewRow() {
    const tbody = document.getElementById('tableBody');
    const row = document.createElement('tr');
    rowCounter++;
    
    row.innerHTML = `
        <td class="person-cell">
            <div class="person-placeholder" data-row-id="${rowCounter}" onclick="openCamera(${rowCounter})">
                Click to Add Photo
            </div>
            <img class="person-photo" style="display: none;" data-row-id="${rowCounter}" onclick="openCamera(${rowCounter})" alt="Person Photo">
        </td>
        <td>
            <input type="tel" placeholder="Enter phone number" class="phone-input">
        </td>
        <td>
            <input type="number" placeholder="Enter money" class="money-input" step="0.01">
        </td>
        <td>
            <input type="text" placeholder="Enter vatti" class="vatti-input">
        </td>
        <td class="assal-cell">
            <input type="number" placeholder="Enter assal" class="assal-input" step="0.01">
        </td>
        <td>
            <input type="text" placeholder="Enter name" class="name-input">
        </td>
    `;
    
    tbody.appendChild(row);
    
    // Add date and serial number to vatti input when focused
    const vattiInput = row.querySelector('.vatti-input');
    vattiInput.addEventListener('focus', function() {
        if (!this.value || this.value.trim() === '') {
            const today = new Date();
            const dateStr = today.toLocaleDateString('en-GB');
            const serial = rowCounter;
            this.value = `${dateStr} - #${serial} - `;
            this.setSelectionRange(this.value.length, this.value.length);
        }
    });
}

function openCamera(rowIndex) {
    currentRowIndex = rowIndex;
    const modal = document.getElementById('cameraModal');
    modal.style.display = 'block';
    
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: 'environment' // Use back camera on mobile
        } 
    })
    .then(function(mediaStream) {
        stream = mediaStream;
        const video = document.getElementById('video');
        video.srcObject = stream;
    })
    .catch(function(err) {
        console.error('Error accessing camera:', err);
        alert('Unable to access camera. Please check permissions.');
        closeModal(modal);
    });
}

document.getElementById('captureBtn').addEventListener('click', function() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const context = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/png');
    
    // Find the row and update the photo
    const placeholder = document.querySelector(`.person-placeholder[data-row-id="${currentRowIndex}"]`);
    const photo = document.querySelector(`.person-photo[data-row-id="${currentRowIndex}"]`);
    
    if (placeholder && photo) {
        placeholder.style.display = 'none';
        photo.src = imageData;
        photo.style.display = 'block';
    }
    
    // Stop camera stream
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    
    closeModal(document.getElementById('cameraModal'));
});

document.getElementById('cancelCameraBtn').addEventListener('click', function() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    closeModal(document.getElementById('cameraModal'));
});

function closeModal(modal) {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }
    modal.style.display = 'none';
}

function showProfit() {
    const vattiInputs = document.querySelectorAll('.vatti-input');
    let total = 0;
    
    vattiInputs.forEach(input => {
        // Extract numeric value from input (handle date and serial number format)
        // Format: "DD/MM/YYYY - #serial - amount" or just "amount"
        const value = input.value.trim();
        if (value) {
            // Try to extract the last number (amount) from the string
            const parts = value.split('-');
            let numericValue = 0;
            
            if (parts.length > 2) {
                // Format: "date - #serial - amount"
                const lastPart = parts[parts.length - 1].trim();
                numericValue = parseFloat(lastPart) || 0;
            } else {
                // Try to parse the whole value as a number
                numericValue = parseFloat(value) || 0;
            }
            
            total += numericValue;
        }
    });
    
    document.getElementById('profitResult').textContent = `Total: ₹${total.toFixed(2)}`;
    document.getElementById('profitModal').style.display = 'block';
}

function showMonthlyProfit() {
    const vattiInputs = document.querySelectorAll('.vatti-input');
    let monthlyTotal = 0;
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    vattiInputs.forEach(input => {
        // Check if the input has a date and if it's from current month
        const value = input.value.trim();
        if (value) {
            // Try to extract date from the value
            const dateMatch = value.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
            if (dateMatch) {
                const day = parseInt(dateMatch[1]);
                const month = parseInt(dateMatch[2]) - 1; // JavaScript months are 0-indexed
                const year = parseInt(dateMatch[3]);
                
                if (month === currentMonth && year === currentYear) {
                    // Extract numeric value from the end
                    const parts = value.split('-');
                    let numericValue = 0;
                    if (parts.length > 2) {
                        const lastPart = parts[parts.length - 1].trim();
                        numericValue = parseFloat(lastPart) || 0;
                    } else {
                        numericValue = parseFloat(value) || 0;
                    }
                    monthlyTotal += numericValue;
                }
            } else {
                // If no date format, assume it's from current month and add it
                const parts = value.split('-');
                let numericValue = 0;
                if (parts.length > 2) {
                    const lastPart = parts[parts.length - 1].trim();
                    numericValue = parseFloat(lastPart) || 0;
                } else {
                    numericValue = parseFloat(value) || 0;
                }
                monthlyTotal += numericValue;
            }
        }
    });
    
    document.getElementById('monthlyProfit').textContent = `Monthly Profit: ₹${monthlyTotal.toFixed(2)}`;
    document.getElementById('notesModal').style.display = 'block';
}

function showAbout() {
    document.getElementById('aboutModal').style.display = 'block';
}


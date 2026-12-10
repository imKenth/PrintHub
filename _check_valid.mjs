import { validCustomerName, validateOrderForm } from './src/utils/validation.ts'
console.log('validCustomerName Test Customer:', validCustomerName('Test Customer'))
console.log('validCustomerName Juan:', validCustomerName('Juan Dela Cruz'))
console.log('validCustomerName A:', validCustomerName('A'))
console.log('validateOrderForm:', JSON.stringify(validateOrderForm({ customerName:'Test Customer', contactNumber:'09171234567', email:'', service:'Documents', paperSize:'A4', color:'Black & White', quantity:1, instructions:'' }, 5)))

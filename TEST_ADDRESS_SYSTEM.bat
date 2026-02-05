@echo off
echo ========================================
echo Testing Address Management System
echo ========================================
echo.

echo Opening test page in browser...
start http://localhost:3000

echo.
echo ========================================
echo TEST CHECKLIST:
echo ========================================
echo.
echo [ ] 1. Login as a customer
echo [ ] 2. Add items to cart
echo [ ] 3. Go to checkout
echo [ ] 4. Click "+ Add New Address" button
echo [ ] 5. Fill in address form and save
echo [ ] 6. Verify address appears in list
echo [ ] 7. Click edit icon (pencil) on address
echo [ ] 8. Modify address and save
echo [ ] 9. Click star icon to set as default
echo [ ] 10. Click trash icon to delete address
echo [ ] 11. Add multiple addresses
echo [ ] 12. Complete an order with selected address
echo.
echo ========================================
echo.

pause

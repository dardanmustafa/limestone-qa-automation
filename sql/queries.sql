-- W3Schools Try-It editor (https://www.w3schools.com/sql/trysql.asp?filename=trysql_select_all)

-- 1. Customers that used United Package, with the number of such orders and their total value.
--    One order has many OrderDetails rows, so orders are counted with DISTINCT.
--    Grouped by CustomerID as well, because a customer name is not guaranteed to be unique.
SELECT
    c.CustomerName,
    c.Country,
    COUNT(DISTINCT o.OrderID) AS NumberOfOrders,
    SUM(od.Quantity * p.Price) AS TotalValue
FROM Customers c
JOIN Orders o ON o.CustomerID = c.CustomerID
JOIN Shippers s ON s.ShipperID = o.ShipperID
JOIN OrderDetails od ON od.OrderID = o.OrderID
JOIN Products p ON p.ProductID = od.ProductID
WHERE s.ShipperName = 'United Package'
GROUP BY c.CustomerID, c.CustomerName, c.Country
ORDER BY TotalValue DESC;

-- 2. Customers with at least one order that never used United Package.
--    Filtering rows with "ShipperName <> 'United Package'" would be wrong: it keeps customers
--    who used United Package for one order and another shipper for the next.
SELECT
    c.CustomerName,
    c.Country
FROM Customers c
WHERE EXISTS (
    SELECT 1
    FROM Orders o
    WHERE o.CustomerID = c.CustomerID
)
AND NOT EXISTS (
    SELECT 1
    FROM Orders o
    JOIN Shippers s ON s.ShipperID = o.ShipperID
    WHERE o.CustomerID = c.CustomerID
      AND s.ShipperName = 'United Package'
)
ORDER BY c.CustomerName;

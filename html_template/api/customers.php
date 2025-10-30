<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single customer
            $query = "SELECT * FROM customers WHERE id = ?";
            $stmt = $db->prepare($query);
            $stmt->bindParam(1, $_GET['id']);
            $stmt->execute();
            $customer = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($customer);
        } else {
            // Get all customers
            $search = isset($_GET['search']) ? $_GET['search'] : '';
            $query = "SELECT * FROM customers";
            if ($search) {
                $query .= " WHERE name LIKE ? OR phone LIKE ?";
            }
            $query .= " ORDER BY name";
            
            $stmt = $db->prepare($query);
            if ($search) {
                $searchParam = "%$search%";
                $stmt->bindParam(1, $searchParam);
                $stmt->bindParam(2, $searchParam);
            }
            $stmt->execute();
            $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($customers);
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $data->name);
        $stmt->bindParam(2, $data->phone);
        $stmt->bindParam(3, $data->email);
        $stmt->bindParam(4, $data->address);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'id' => $db->lastInsertId()]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to create customer']);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "UPDATE customers SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $data->name);
        $stmt->bindParam(2, $data->phone);
        $stmt->bindParam(3, $data->email);
        $stmt->bindParam(4, $data->address);
        $stmt->bindParam(5, $data->id);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update customer']);
        }
        break;
        
    case 'DELETE':
        $id = $_GET['id'];
        
        $query = "DELETE FROM customers WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $id);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to delete customer']);
        }
        break;
}
?>
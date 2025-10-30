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
        if (isset($_GET['reg'])) {
            // Get single vehicle
            $query = "SELECT v.*, c.name as owner_name FROM vehicles v 
                     LEFT JOIN customers c ON v.owner_id = c.id 
                     WHERE v.registration = ?";
            $stmt = $db->prepare($query);
            $stmt->bindParam(1, $_GET['reg']);
            $stmt->execute();
            $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($vehicle);
        } else {
            // Get all vehicles
            $search = isset($_GET['search']) ? $_GET['search'] : '';
            $query = "SELECT v.*, c.name as owner_name FROM vehicles v 
                     LEFT JOIN customers c ON v.owner_id = c.id";
            if ($search) {
                $query .= " WHERE v.registration LIKE ? OR c.name LIKE ?";
            }
            $query .= " ORDER BY v.registration";
            
            $stmt = $db->prepare($query);
            if ($search) {
                $searchParam = "%$search%";
                $stmt->bindParam(1, $searchParam);
                $stmt->bindParam(2, $searchParam);
            }
            $stmt->execute();
            $vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($vehicles);
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "INSERT INTO vehicles (registration, make, model, year, owner_id) VALUES (?, ?, ?, ?, ?)";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $data->registration);
        $stmt->bindParam(2, $data->make);
        $stmt->bindParam(3, $data->model);
        $stmt->bindParam(4, $data->year);
        $stmt->bindParam(5, $data->owner_id);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to create vehicle']);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        $query = "UPDATE vehicles SET registration = ?, make = ?, model = ?, year = ?, owner_id = ? WHERE registration = ?";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $data->registration);
        $stmt->bindParam(2, $data->make);
        $stmt->bindParam(3, $data->model);
        $stmt->bindParam(4, $data->year);
        $stmt->bindParam(5, $data->owner_id);
        $stmt->bindParam(6, $data->original_registration);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update vehicle']);
        }
        break;
        
    case 'DELETE':
        $reg = $_GET['reg'];
        
        $query = "DELETE FROM vehicles WHERE registration = ?";
        $stmt = $db->prepare($query);
        $stmt->bindParam(1, $reg);
        
        if ($stmt->execute()) {
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to delete vehicle']);
        }
        break;
}
?>
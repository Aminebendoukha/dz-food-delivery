<?php
/**
 * Response Utility Class
 * Provides consistent API response formatting with enhanced error handling
 */

class Response {
    /**
     * Send success response
     */
    public function success($data = null, $message = 'Success', $meta = null, $code = 200) {
        http_response_code($code);
        
        $response = [
            'success' => true,
            'message' => $message,
            'timestamp' => date('c')
        ];
        
        if ($data !== null) {
            $response['data'] = $data;
        }
        
        if ($meta !== null) {
            $response['meta'] = $meta;
        }
        
        $this->send($response);
    }

    /**
     * Send error response
     */
    public function error($message = 'Error', $code = 400, $details = null, $errors = null) {
        http_response_code($code);
        
        $response = [
            'success' => false,
            'error' => $message,
            'timestamp' => date('c')
        ];
        
        if ($details !== null) {
            $response['details'] = $details;
        }
        
        if ($errors !== null) {
            $response['errors'] = $errors;
        }
        
        // Log error
        Logger::error("API Error: $message", [
            'code' => $code,
            'details' => $details,
            'uri' => $_SERVER['REQUEST_URI'] ?? 'UNKNOWN'
        ]);
        
        $this->send($response);
    }

    /**
     * Send JSON response
     */
    public function json($data, $code = 200) {
        http_response_code($code);
        $this->send($data);
    }

    /**
     * Send paginated response
     */
    public function paginated($data, $page, $perPage, $total, $message = 'Success') {
        $this->success($data, $message, [
            'pagination' => [
                'page' => (int)$page,
                'per_page' => (int)$perPage,
                'total' => (int)$total,
                'total_pages' => (int)ceil($total / $perPage),
                'has_next' => ($page * $perPage) < $total,
                'has_prev' => $page > 1
            ]
        ]);
    }

    /**
     * Send response with compression if available
     */
    private function send($data) {
        header('Content-Type: application/json; charset=utf-8');
        
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        
        // Enable compression if available
        if (extension_loaded('zlib') && !ob_get_level()) {
            ob_start('ob_gzhandler');
        }
        
        echo $json;
        exit;
    }
}
?>

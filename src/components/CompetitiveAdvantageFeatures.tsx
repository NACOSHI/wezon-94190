import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield,
  Leaf,
  Wifi,
  Thermometer,
  Lock,
  Camera,
  Lightbulb,
  Zap,
  Award,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  QrCode,
  Smartphone,
  Globe,
  Users,
  Star,
  TreePine,
  Battery,
  WifiOff,
  CloudRain,
  Sun,
  Wind,
  Activity,
  Map,
  Calendar,
  Clock,
  Target
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';

interface BlockchainVerification {
  id: string;
  type: 'property' | 'host' | 'guest' | 'transaction';
  status: 'verified' | 'pending' | 'failed';
  hash: string;
  timestamp: Date;
  details: string;
}

interface IoTDevice {
  id: string;
  name: string;
  type: 'thermostat' | 'lock' | 'camera' | 'sensor' | 'lighting';
  status: 'online' | 'offline' | 'error';
  value: string | number;
  unit?: string;
  lastUpdate: Date;
  batteryLevel?: number;
}

interface SustainabilityMetric {
  category: string;
  score: number;
  target: number;
  unit: string;
  trend: 'improving' | 'stable' | 'declining';
  impact: string;
  actions: string[];
}

interface SmartInsight {
  type: 'energy' | 'security' | 'comfort' | 'sustainability';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  actionRequired: boolean;
  estimatedSavings?: string;
}

const CompetitiveAdvantageFeatures = () => {
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();
  
  const [blockchainVerifications, setBlockchainVerifications] = useState<BlockchainVerification[]>([
    {
      id: 'bv_001',
      type: 'property',
      status: 'verified',
      hash: '0x7d1a2b3c4e5f6a7b8c9d0e1f2a3b4c5d',
      timestamp: new Date(Date.now() - 3600000),
      details: 'Property ownership and legal compliance verified'
    },
    {
      id: 'bv_002',
      type: 'host',
      status: 'verified',
      hash: '0xa1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6',
      timestamp: new Date(Date.now() - 7200000),
      details: 'Host identity and background check completed'
    },
    {
      id: 'bv_003',
      type: 'transaction',
      status: 'pending',
      hash: '0x9f8e7d6c5b4a39281726354849576a7b',
      timestamp: new Date(Date.now() - 900000),
      details: 'Payment transaction being processed'
    }
  ]);

  const [iotDevices, setIoTDevices] = useState<IoTDevice[]>([
    {
      id: 'iot_001',
      name: 'Smart Thermostat',
      type: 'thermostat',
      status: 'online',
      value: 24,
      unit: '°C',
      lastUpdate: new Date(Date.now() - 300000),
      batteryLevel: 85
    },
    {
      id: 'iot_002',
      name: 'Front Door Lock',
      type: 'lock',
      status: 'online',
      value: 'Locked',
      lastUpdate: new Date(Date.now() - 120000),
      batteryLevel: 92
    },
    {
      id: 'iot_003',
      name: 'Security Camera',
      type: 'camera',
      status: 'online',
      value: 'Recording',
      lastUpdate: new Date(Date.now() - 60000)
    },
    {
      id: 'iot_004',
      name: 'Energy Monitor',
      type: 'sensor',
      status: 'online',
      value: 2.3,
      unit: 'kW',
      lastUpdate: new Date(Date.now() - 180000)
    },
    {
      id: 'iot_005',
      name: 'Smart Lighting',
      type: 'lighting',
      status: 'offline',
      value: 'Off',
      lastUpdate: new Date(Date.now() - 3600000),
      batteryLevel: 15
    }
  ]);

  const [sustainabilityMetrics, setSustainabilityMetrics] = useState<SustainabilityMetric[]>([
    {
      category: 'Energy Efficiency',
      score: 87,
      target: 90,
      unit: '%',
      trend: 'improving',
      impact: 'Reduced CO2 by 12.5 tons annually',
      actions: ['LED lighting upgrade', 'Smart thermostat optimization', 'Solar panel installation']
    },
    {
      category: 'Water Conservation',
      score: 78,
      target: 85,
      unit: '%',
      trend: 'stable',
      impact: 'Saved 15,000L water monthly',
      actions: ['Low-flow fixtures', 'Rainwater harvesting', 'Greywater recycling']
    },
    {
      category: 'Waste Reduction',
      score: 92,
      target: 95,
      unit: '%',
      trend: 'improving',
      impact: '95% waste diverted from landfills',
      actions: ['Composting program', 'Recycling optimization', 'Zero single-use plastics']
    },
    {
      category: 'Local Sourcing',
      score: 65,
      target: 80,
      unit: '%',
      trend: 'improving',
      impact: 'Supporting 25+ local businesses',
      actions: ['Local food partnerships', 'Artisan collaborations', 'Community initiatives']
    }
  ]);

  const [smartInsights, setSmartInsights] = useState<SmartInsight[]>([
    {
      type: 'energy',
      title: 'Peak Usage Optimization',
      description: 'AC usage 23% higher than optimal. Adjust thermostat schedule to save $45/month.',
      priority: 'medium',
      actionRequired: true,
      estimatedSavings: '$45/month'
    },
    {
      type: 'security',
      title: 'Smart Lock Battery Low',
      description: 'Front door lock battery at 15%. Schedule maintenance to prevent lockouts.',
      priority: 'high',
      actionRequired: true
    },
    {
      type: 'comfort',
      title: 'Guest Comfort Score',
      description: 'Temperature preferences align with 94% of guests. Current settings optimal.',
      priority: 'low',
      actionRequired: false
    },
    {
      type: 'sustainability',
      title: 'Carbon Neutral Achievement',
      description: 'Property achieved carbon neutral status! 15% better than local average.',
      priority: 'low',
      actionRequired: false
    }
  ]);

  // Blockchain verification simulation
  const verifyOnBlockchain = async (type: string) => {
    toast({
      title: "Blockchain Verification Started",
      description: "Submitting verification to distributed ledger...",
    });

    // Simulate blockchain processing
    setTimeout(() => {
      const newVerification: BlockchainVerification = {
        id: `bv_${Date.now()}`,
        type: type as any,
        status: 'verified',
        hash: `0x${Math.random().toString(16).substring(2, 34)}`,
        timestamp: new Date(),
        details: `${type} verification completed successfully`
      };
      
      setBlockchainVerifications(prev => [newVerification, ...prev]);
      
      toast({
        title: "✓ Blockchain Verified",
        description: "Verification recorded on immutable ledger",
      });
    }, 3000);
  };

  // IoT device control
  const controlIoTDevice = async (deviceId: string, action: string) => {
    setIoTDevices(prev => prev.map(device => 
      device.id === deviceId 
        ? { ...device, status: 'online', lastUpdate: new Date() }
        : device
    ));

    toast({
      title: "IoT Command Sent",
      description: `Device ${deviceId} ${action} command executed`,
    });
  };

  // Smart home automation
  const triggerAutomation = (scenario: string) => {
    toast({
      title: "Smart Automation Triggered",
      description: `${scenario} scenario activated across all connected devices`,
    });
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'thermostat': return <Thermometer className="h-5 w-5" />;
      case 'lock': return <Lock className="h-5 w-5" />;
      case 'camera': return <Camera className="h-5 w-5" />;
      case 'sensor': return <Activity className="h-5 w-5" />;
      case 'lighting': return <Lightbulb className="h-5 w-5" />;
      default: return <Wifi className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'offline': return 'text-red-500';
      case 'error': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Competitive Advantage Hub</h1>
          <p className="text-gray-600">Next-generation features that set WEZON apart</p>
        </div>
        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <Award className="h-4 w-4 mr-2" />
          Industry Leading
        </Badge>
      </div>

      <Tabs defaultValue="blockchain" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="blockchain">🔗 Blockchain</TabsTrigger>
          <TabsTrigger value="iot">🏠 Smart Home</TabsTrigger>
          <TabsTrigger value="sustainability">🌱 Sustainability</TabsTrigger>
          <TabsTrigger value="automation">🤖 AI Automation</TabsTrigger>
        </TabsList>

        {/* Blockchain Verification */}
        <TabsContent value="blockchain" className="space-y-6">
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-blue-600" />
                Blockchain Verification System
                <Badge className="bg-blue-500 text-white text-xs">Immutable Trust</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card className="text-center p-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">98.7%</div>
                  <div className="text-sm text-gray-600">Verification Rate</div>
                </Card>
                
                <Card className="text-center p-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <QrCode className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-600">15.2K</div>
                  <div className="text-sm text-gray-600">Properties Verified</div>
                </Card>
                
                <Card className="text-center p-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-purple-600">45.8K</div>
                  <div className="text-sm text-gray-600">Verified Hosts</div>
                </Card>
                
                <Card className="text-center p-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Zap className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="text-2xl font-bold text-orange-600">2.3s</div>
                  <div className="text-sm text-gray-600">Avg Verification</div>
                </Card>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">Recent Verifications</h3>
                  <Button 
                    onClick={() => verifyOnBlockchain('property')}
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    New Verification
                  </Button>
                </div>

                {blockchainVerifications.map((verification) => (
                  <Card key={verification.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          verification.status === 'verified' ? 'bg-green-100' :
                          verification.status === 'pending' ? 'bg-orange-100' : 'bg-red-100'
                        }`}>
                          {verification.status === 'verified' && <CheckCircle className="h-5 w-5 text-green-600" />}
                          {verification.status === 'pending' && <Clock className="h-5 w-5 text-orange-600" />}
                          {verification.status === 'failed' && <AlertCircle className="h-5 w-5 text-red-600" />}
                        </div>
                        <div>
                          <div className="font-medium capitalize">{verification.type} Verification</div>
                          <div className="text-sm text-gray-600">{verification.details}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={`${
                          verification.status === 'verified' ? 'bg-green-500' :
                          verification.status === 'pending' ? 'bg-orange-500' : 'bg-red-500'
                        } text-white text-xs`}>
                          {verification.status.toUpperCase()}
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">
                          {verification.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 p-2 bg-gray-100 rounded text-xs font-mono">
                      Hash: {verification.hash}
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* IoT Smart Home */}
        <TabsContent value="iot" className="space-y-6">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-6 w-6 text-green-600" />
                Smart Home IoT Control Center
                <Badge className="bg-green-500 text-white text-xs">Real-time Control</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                {iotDevices.map((device) => (
                  <Card key={device.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        device.status === 'online' ? 'bg-green-100' :
                        device.status === 'offline' ? 'bg-red-100' : 'bg-orange-100'
                      }`}>
                        {getDeviceIcon(device.type)}
                      </div>
                      <div className={`w-3 h-3 rounded-full ${
                        device.status === 'online' ? 'bg-green-500' :
                        device.status === 'offline' ? 'bg-red-500' : 'bg-orange-500'
                      } animate-pulse`}></div>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">{device.name}</h4>
                      <div className="text-lg font-bold">
                        {device.value}{device.unit && ` ${device.unit}`}
                      </div>
                      <div className="text-xs text-gray-500">
                        Updated {Math.floor((Date.now() - device.lastUpdate.getTime()) / 60000)}m ago
                      </div>
                      
                      {device.batteryLevel && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span>Battery</span>
                            <span>{device.batteryLevel}%</span>
                          </div>
                          <Progress value={device.batteryLevel} className="h-1" />
                        </div>
                      )}
                      
                      <Button 
                        size="sm" 
                        className="w-full text-xs"
                        onClick={() => controlIoTDevice(device.id, 'toggle')}
                        disabled={device.status === 'offline'}
                      >
                        Control
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Smart Automation Scenarios */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Smart Automation Scenarios</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    className="h-20 flex-col gap-2 bg-blue-500 hover:bg-blue-600"
                    onClick={() => triggerAutomation('Guest Arrival')}
                  >
                    <Users className="h-6 w-6" />
                    <span className="text-sm">Guest Arrival</span>
                  </Button>
                  
                  <Button 
                    className="h-20 flex-col gap-2 bg-green-500 hover:bg-green-600"
                    onClick={() => triggerAutomation('Energy Saving')}
                  >
                    <Leaf className="h-6 w-6" />
                    <span className="text-sm">Eco Mode</span>
                  </Button>
                  
                  <Button 
                    className="h-20 flex-col gap-2 bg-purple-500 hover:bg-purple-600"
                    onClick={() => triggerAutomation('Security Mode')}
                  >
                    <Shield className="h-6 w-6" />
                    <span className="text-sm">Security Mode</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sustainability Tracking */}
        <TabsContent value="sustainability" className="space-y-6">
          <Card className="bg-gradient-to-r from-green-50 to-teal-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Leaf className="h-6 w-6 text-green-600" />
                Sustainability & ESG Tracking
                <Badge className="bg-green-500 text-white text-xs">Carbon Neutral</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sustainabilityMetrics.map((metric, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{metric.category}</h4>
                      <div className="flex items-center gap-2">
                        {metric.trend === 'improving' && <TrendingUp className="h-4 w-4 text-green-500" />}
                        {metric.trend === 'declining' && <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />}
                        {metric.trend === 'stable' && <div className="w-4 h-4 bg-gray-400 rounded-full" />}
                        <Badge className={`text-xs ${
                          metric.score >= metric.target ? 'bg-green-500 text-white' :
                          metric.score >= metric.target * 0.8 ? 'bg-orange-500 text-white' :
                          'bg-red-500 text-white'
                        }`}>
                          {metric.score}{metric.unit}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Progress to Target</span>
                          <span>{metric.score}/{metric.target}{metric.unit}</span>
                        </div>
                        <Progress 
                          value={(metric.score / metric.target) * 100} 
                          className="h-2"
                        />
                      </div>
                      
                      <div className="text-sm text-green-600 font-medium">
                        📊 {metric.impact}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="text-sm font-medium">Planned Actions:</div>
                        {metric.actions.map((action, actionIndex) => (
                          <div key={actionIndex} className="text-xs text-gray-600 flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {action}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* ESG Score */}
              <Card className="mt-6 bg-green-100">
                <CardContent className="p-6 text-center">
                  <div className="text-4xl font-bold text-green-600 mb-2">92/100</div>
                  <div className="text-lg font-semibold text-green-800 mb-2">ESG Composite Score</div>
                  <div className="text-sm text-green-700">
                    Top 5% in sustainable hospitality. Certified carbon neutral property.
                  </div>
                  <Badge className="mt-3 bg-green-600 text-white">
                    🏆 ESG Excellence Award
                  </Badge>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Automation */}
        <TabsContent value="automation" className="space-y-6">
          <Card className="bg-gradient-to-r from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-6 w-6 text-purple-600" />
                AI-Powered Smart Insights
                <Badge className="bg-purple-500 text-white text-xs">Predictive Analytics</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {smartInsights.map((insight, index) => (
                  <Card key={index} className={`p-4 border-l-4 ${
                    insight.priority === 'high' ? 'border-l-red-500 bg-red-50' :
                    insight.priority === 'medium' ? 'border-l-orange-500 bg-orange-50' :
                    'border-l-green-500 bg-green-50'
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          insight.type === 'energy' ? 'bg-yellow-100' :
                          insight.type === 'security' ? 'bg-red-100' :
                          insight.type === 'comfort' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          {insight.type === 'energy' && <Zap className="h-5 w-5 text-yellow-600" />}
                          {insight.type === 'security' && <Shield className="h-5 w-5 text-red-600" />}
                          {insight.type === 'comfort' && <Thermometer className="h-5 w-5 text-blue-600" />}
                          {insight.type === 'sustainability' && <Leaf className="h-5 w-5 text-green-600" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{insight.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{insight.description}</p>
                          {insight.estimatedSavings && (
                            <Badge className="bg-green-100 text-green-700 text-xs">
                              💰 Save {insight.estimatedSavings}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={`text-xs ${
                          insight.priority === 'high' ? 'bg-red-500 text-white' :
                          insight.priority === 'medium' ? 'bg-orange-500 text-white' :
                          'bg-green-500 text-white'
                        }`}>
                          {insight.priority.toUpperCase()}
                        </Badge>
                        {insight.actionRequired && (
                          <div className="mt-2">
                            <Button size="sm" className="text-xs">
                              Take Action
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* AI Performance Metrics */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg">AI Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">94.7%</div>
                      <div className="text-sm text-gray-600">Prediction Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">$2,350</div>
                      <div className="text-sm text-gray-600">Monthly Savings</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">156</div>
                      <div className="text-sm text-gray-600">Actions Automated</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">23%</div>
                      <div className="text-sm text-gray-600">Efficiency Increase</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CompetitiveAdvantageFeatures;